import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore'
import { calculateMonitoring } from '../src/utils/liquidity.js'

const projectId = 'demo-ews-bmt-security'
const host = process.env.FIRESTORE_EMULATOR_HOST
if (!host || !/^(localhost|127\.0\.0\.1):\d+$/.test(host)) {
  throw new Error('Run only against a local Firestore emulator.')
}
const env = await initializeTestEnvironment({
  projectId,
  firestore: { rules: readFileSync('firestore.rules', 'utf8') },
})
const base = 'organizations/bmt-demo'
const paramPath = `${base}/parameters/active`
const params = { method: 'ratio', normalMin: 120, warningMin: 100 }
const input = { cash: 250000000, incomingInstallments: 120000000, savingsWithdrawal: 80000000, operationalExpenses: 50000000, otherLiabilities: 50000000 }
let count = 0
async function check(label, operation) {
  await operation()
  console.log(`[PASS] ${label}`)
  count++
}
try {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore()
    for (const [uid, role, organizationId] of [
      ['admin','admin','bmt-demo'], ['staff','staff','bmt-demo'],
      ['viewer','viewer','bmt-demo'], ['outsider','admin','other-bmt'],
    ]) {
      await setDoc(doc(db, 'users', uid), { role, organizationId })
    }
    await setDoc(doc(db, base), { name: 'BMT Demo' })
    await setDoc(doc(db, paramPath), { ...params, updatedAt: Timestamp.now(), updatedBy: 'admin' })
  })
  const db = uid => uid ? env.authenticatedContext(uid).firestore() : env.unauthenticatedContext().firestore()
  const admin = db('admin'), staff = db('staff'), viewer = db('viewer')
  const outsider = db('outsider'), unregistered = db('unregistered'), publicDb = db()
  const record = (uid, override = {}) => ({
    ...calculateMonitoring(input, params), date: '2026-12-03',
    createdAt: serverTimestamp(), createdBy: uid, ...override,
  })
  const ref = (client, id) => doc(client, `${base}/monitoring/${id}`)
  const write = (client, id, uid, override) => setDoc(ref(client, id), record(uid, override))
  await check('Admin reads own profile', () => assertSucceeds(getDoc(doc(admin, 'users/admin'))))
  await check('Staff cannot modify own role', () => assertFails(updateDoc(doc(staff, 'users/staff'), { role: 'admin' })))
  await check('Admin cannot read another profile', () => assertFails(getDoc(doc(admin, 'users/staff'))))
  for (const [label, client] of [['Public',publicDb],['Outside organization',outsider],['No profile',unregistered]]) {
    await check(`${label} cannot read parameters`, () => assertFails(getDoc(doc(client, paramPath))))
    await check(`${label} cannot read monitoring`, () => assertFails(getDoc(ref(client, 'admin-valid'))))
  }
  await check('Admin writes valid monitoring', () => assertSucceeds(write(admin, 'admin-valid', 'admin')))
  await check('Staff writes valid monitoring', () => assertSucceeds(write(staff, 'staff-valid', 'staff')))
  await check('Viewer reads monitoring', () => assertSucceeds(getDoc(ref(viewer, 'admin-valid'))))
  await check('Viewer cannot create monitoring', () => assertFails(write(viewer, 'viewer-invalid', 'viewer')))
  await check('Admin cannot edit history', () => assertFails(updateDoc(ref(admin, 'admin-valid'), { cash: 1 })))
  await check('Admin cannot delete history', () => assertFails(deleteDoc(ref(admin, 'admin-valid'))))
  await check('Forged creator rejected', () => assertFails(write(staff, 'forged-uid', 'admin')))
  await check('Negative amount rejected', () => assertFails(write(admin, 'negative', 'admin', { cash: -1 })))
  await check('Wrong total rejected', () => assertFails(write(admin, 'wrong-total', 'admin', { totalLiabilities: 1 })))
  await check('Wrong ratio rejected', () => assertFails(write(admin, 'wrong-ratio', 'admin', { liquidityRatio: 138.888888889, assessmentValue: 138.888888889 })))
  await check('Wrong status rejected', () => assertFails(write(admin, 'wrong-status', 'admin', { status: 'bahaya' })))
  await check('Stale thresholds rejected', () => assertFails(write(admin, 'stale', 'admin', { parameters: { ...params, normalMin: 130 } })))
  await check('Impossible month rejected', () => assertFails(write(admin, 'bad-date', 'admin', { date: '2026-99-01' })))
  const zero = { ...calculateMonitoring({ ...input, savingsWithdrawal: 0, operationalExpenses: 0, otherLiabilities: 0 }, params) }
  await check('Zero liabilities accepted', () => assertSucceeds(write(admin, 'zero', 'admin', zero)))
  const update = uid => ({ ...params, updatedAt: serverTimestamp(), updatedBy: uid })
  await check('Staff cannot change parameters', () => assertFails(setDoc(doc(staff, paramPath), update('staff'))))
  await check('Viewer cannot change parameters', () => assertFails(setDoc(doc(viewer, paramPath), update('viewer'))))
  await check('Admin cannot set invalid thresholds', () => assertFails(setDoc(doc(admin, paramPath), { ...update('admin'), normalMin: 90 })))
  await check('Admin can save parameters', () => assertSucceeds(setDoc(doc(admin, paramPath), update('admin'))))
  const nominal = { method: 'nominal', normalMin: 5000000, warningMin: 2000000 }
  await check('Admin can switch to nominal method', () => assertSucceeds(setDoc(doc(admin, paramPath), { ...nominal, updatedAt: serverTimestamp(), updatedBy: 'admin' })))
  await check('Nominal monitoring accepted', () => assertSucceeds(write(admin, 'nominal', 'admin', calculateMonitoring(input, nominal))))
  assert.equal((await getDoc(ref(admin, 'admin-valid'))).data().status, 'normal')
  console.log(`SUCCESS: ${count} security checks passed.`)
} finally {
  await env.cleanup()
}

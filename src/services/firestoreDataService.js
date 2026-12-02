import { collection, doc, onSnapshot, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '@/config/firebase'
import { validateParameters, calculateMonitoring } from '@/utils/liquidity'
import { validateMonitoringInput } from '@/services/monitoringService'

const parameterRef = (orgId) => doc(db, 'organizations', orgId, 'parameters', 'active')
const recordsRef = (orgId) => collection(db, 'organizations', orgId, 'monitoring')
const iso = (timestamp) => timestamp?.toDate?.().toISOString() ?? null
function cleanParameters(data) {
  if (!validateParameters(data).isValid) throw new Error('Parameter database tidak valid.')
  return { method: data.method, normalMin: Number(data.normalMin), warningMin: Number(data.warningMin) }
}
export function subscribeParameters(orgId, next, fail) {
  return onSnapshot(parameterRef(orgId), { includeMetadataChanges: true }, snapshot => {
    if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return
    try {
      if (!snapshot.exists()) throw new Error('Dokumen parameters/active belum dibuat.')
      const data = snapshot.data()
      next({ ...cleanParameters(data), updatedAt: iso(data.updatedAt) })
    } catch (error) { fail(error) }
  }, fail)
}
export function subscribeMonitoring(orgId, next, fail) {
  return onSnapshot(recordsRef(orgId), { includeMetadataChanges: true }, snapshot => {
    if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return
    try {
      next(snapshot.docs.map(item => {
        const data = item.data()
        return { ...data, id: item.id, createdAt: iso(data.createdAt) }
      }))
    } catch (error) { fail(error) }
  }, fail)
}
export async function saveCloudParameters(orgId, uid, parameters) {
  const data = cleanParameters(parameters)
  await setDoc(parameterRef(orgId), { ...data, updatedAt: serverTimestamp(), updatedBy: uid })
  return { ...data, updatedAt: new Date().toISOString() }
}
export async function saveCloudMonitoring(orgId, uid, record) {
  if (!record?.id || !validateMonitoringInput(record).isValid) throw new Error('Data pemantauan tidak valid.')
  const parameters = cleanParameters(record.parameters)
  const ref = doc(recordsRef(orgId), record.id)
  await runTransaction(db, async transaction => {
    const existing = await transaction.get(ref)
    if (existing.exists()) {
      if (existing.data().createdBy !== uid) throw new Error('ID pemantauan sudah digunakan.')
      return
    }
    const active = await transaction.get(parameterRef(orgId))
    if (!active.exists()) throw new Error('Parameter aktif belum tersedia.')
    const current = cleanParameters(active.data())
    if (current.method !== parameters.method || current.normalMin !== parameters.normalMin || current.warningMin !== parameters.warningMin) {
      throw new Error('Parameter aktif berubah. Kembali ke input dan hitung ulang.')
    }
    transaction.set(ref, { ...calculateMonitoring(record, parameters), date: record.date, createdAt: serverTimestamp(), createdBy: uid })
  })
}


import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserSessionPersistence,
} from 'firebase/auth'

import {
  doc,
  getDoc,
} from 'firebase/firestore'

import {
  auth,
  db,
} from '@/config/firebase'

export async function loginUser(email, password) {
  await setPersistence(
    auth,
    browserSessionPersistence
  )

  const credential =
    await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    )

  return credential.user
}

export async function logoutUser() {
  await signOut(auth)
}

export function subscribeToAuth(callback) {
  return onAuthStateChanged(
    auth,
    callback
  )
}

export async function getUserProfile(uid) {
  const reference = doc(
    db,
    'users',
    uid
  )

  const snapshot = await getDoc(reference)

  if (!snapshot.exists()) {
    return null
  }

  return {
    ...snapshot.data(),
    uid: snapshot.id,
  }
}

export function getAuthErrorMessage(error) {
  switch (error?.code) {

    case 'auth/invalid-email':
      return 'Format email tidak valid.'

    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Email atau password tidak sesuai.'

    case 'auth/user-disabled':
      return 'Akun ini telah dinonaktifkan.'

    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan login. Coba kembali nanti.'

    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah.'

    case 'permission-denied':
      return 'Anda tidak memiliki izin mengakses data.'

    default:
      return 'Terjadi kesalahan. Silakan coba kembali.'

  }
}

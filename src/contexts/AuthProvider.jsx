
import {
  useEffect,
  useState,
} from 'react'

import {
  AuthContext,
} from './authContext'

import {
  loginUser,
  logoutUser,
  subscribeToAuth,
  getUserProfile,
  getAuthErrorMessage,
} from '@/services/authService'

const ALLOWED_ROLES = [
  'admin',
  'staff',
  'viewer',
]

export default function AuthProvider({
  children,
}) {
  const [user, setUser] = useState(null)

  const [profile, setProfile] =
    useState(null)

  const [loading, setLoading] =
    useState(true)

  const [authError, setAuthError] =
    useState('')

  useEffect(() => {
    let active = true
    let revision = 0

    const unsubscribe = subscribeToAuth(
      async (firebaseUser) => {

        const currentRevision = ++revision

        if (!active) return

        setUser(null)
        setProfile(null)
        setLoading(true)

        if (!firebaseUser) {
          setLoading(false)
          return
        }

        try {
          const userProfile =
            await getUserProfile(
              firebaseUser.uid
            )

          if (
            !active ||
            currentRevision !== revision
          ) return

          const validProfile =
            userProfile &&
            typeof userProfile.organizationId === 'string' &&
            userProfile.organizationId.trim() !== '' &&
            ALLOWED_ROLES.includes(
              userProfile.role
            )

          if (!validProfile) {
            setAuthError(
              'Akun belum memiliki hak akses organisasi.'
            )

            await logoutUser()
            return
          }

          setUser(firebaseUser)
          setProfile(userProfile)
          setAuthError('')

        } catch (error) {

          if (
            !active ||
            currentRevision !== revision
          ) return

          setAuthError(
            getAuthErrorMessage(error)
          )

          try {
            await logoutUser()
          } catch (logoutError) {
            console.error(logoutError)
          }

        } finally {

          if (
            active &&
            currentRevision === revision
          ) {
            setLoading(false)
          }

        }
      }
    )

    return () => {
      active = false
      revision += 1
      unsubscribe()
    }

  }, [])

  async function login(email, password) {
    setAuthError('')

    return loginUser(
      email,
      password
    )
  }

  async function logout() {
    await logoutUser()
    setAuthError('')
  }

  const value = {
    user,
    profile,
    loading,
    authError,
    login,
    logout,

    isAuthenticated: Boolean(
      user && profile
    ),

    isAdmin: profile?.role === 'admin',

    organizationId:
      profile?.organizationId || null,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

import { useEffect, useState } from 'react'
import { OrganizationDataContext } from './organizationDataContext'
import { useAuth } from '@/hooks/useAuth'
import { subscribeParameters, subscribeMonitoring, saveCloudParameters, saveCloudMonitoring } from '@/services/firestoreDataService'

export default function OrganizationDataProvider({ children }) {
  const { organizationId, user, profile } = useAuth()
  const [parameters, setParameters] = useState(null)
  const [records, setRecords] = useState(null)
  const [error, setError] = useState('')
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const fail = (err) => setError(err.message || 'Database tidak dapat diakses.')
    const a = subscribeParameters(organizationId, data => {
      setParameters(data)
      setError('')
    }, fail)
    const b = subscribeMonitoring(organizationId, data => {
      setRecords(data)
    }, fail)
    const timer = setTimeout(() => setSlow(true), 10000)
    return () => { a(); b(); clearTimeout(timer) }
  }, [organizationId])
  if (error || !parameters || !records) {
    return <div className="rounded-xl border bg-white p-6 text-sm" role="status">
      <p>{error || (slow ? 'Koneksi database belum tersedia. Periksa internet dan rules.' : 'Memuat data Cloud Firestore...')}</p>
      {(error || slow) && <button className="mt-3 underline" onClick={() => window.location.reload()}>Coba lagi</button>}
    </div>
  }
  return <OrganizationDataContext.Provider value={{
    parameters, records,
    canEditParameters: profile.role === 'admin',
    canCreateMonitoring: ['admin', 'staff'].includes(profile.role),
    saveParameters: data => saveCloudParameters(organizationId, user.uid, data),
    saveMonitoring: data => saveCloudMonitoring(organizationId, user.uid, data),
  }}>{children}</OrganizationDataContext.Provider>
}

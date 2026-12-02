import { useContext } from 'react'
import { OrganizationDataContext } from '@/contexts/organizationDataContext'
export function useOrganizationData() {
  const value = useContext(OrganizationDataContext)
  if (!value) throw new Error('OrganizationDataProvider belum tersedia.')
  return value
}

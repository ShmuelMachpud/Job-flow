import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import * as companiesApi from '../api/companies.api.ts'
import type { Company, CompanyInput } from '../types/companies.types.ts'

const collectionApi: CollectionApi<Company, CompanyInput> = {
  fetchAll: companiesApi.fetchCompanies,
  create: companiesApi.createCompany,
  update: companiesApi.updateCompany,
  remove: companiesApi.deleteCompany,
  compare: (a, b) => a.name.localeCompare(b.name, 'he'),
}

export function useCompanies() {
  return useCollection(collectionApi)
}

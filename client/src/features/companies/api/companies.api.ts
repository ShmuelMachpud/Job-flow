import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type { Company, CompanyInput } from '../types/companies.types.ts'

const BASE_URL = '/api/companies'

export async function fetchCompanies(signal?: AbortSignal): Promise<Company[]> {
  const body = await requestJson<{ companies: Company[] }>('GET', BASE_URL, { signal })
  return body.companies
}

export async function fetchCompany(id: string, signal?: AbortSignal): Promise<Company> {
  const url = `${BASE_URL}/${encodeURIComponent(id)}`
  const body = await requestJson<{ company: Company }>('GET', url, { signal })
  return body.company
}

export async function createCompany(input: CompanyInput): Promise<Company> {
  const body = await requestJson<{ company: Company }>('POST', BASE_URL, { body: input })
  return body.company
}

export async function updateCompany(id: number, input: CompanyInput): Promise<Company> {
  const body = await requestJson<{ company: Company }>('PUT', `${BASE_URL}/${id}`, {
    body: input,
  })
  return body.company
}

export async function deleteCompany(id: number): Promise<void> {
  await requestDelete(`${BASE_URL}/${id}`)
}

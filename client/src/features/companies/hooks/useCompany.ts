import { useEffect, useState } from 'react'
import * as companiesApi from '../api/companies.api.ts'
import type { Company, CompanyInput } from '../types/companies.types.ts'

type CompanyState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'ready'; company: Company }

async function loadCompany(id: string, signal?: AbortSignal): Promise<CompanyState> {
  try {
    return { status: 'ready', company: await companiesApi.fetchCompany(id, signal) }
  } catch (error) {
    return { status: 'error', error }
  }
}

// id comes from the page's address, so it may not match a company
export function useCompany(id: string) {
  const [state, setState] = useState<CompanyState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    void loadCompany(id, controller.signal).then((next) => {
      if (!controller.signal.aborted) setState(next)
    })
    return () => controller.abort()
  }, [id])

  const retry = async () => {
    setState({ status: 'loading' })
    setState(await loadCompany(id))
  }

  const edit = async (companyId: number, input: CompanyInput) => {
    const company = await companiesApi.updateCompany(companyId, input)
    setState({ status: 'ready', company })
  }

  return { state, retry, edit }
}

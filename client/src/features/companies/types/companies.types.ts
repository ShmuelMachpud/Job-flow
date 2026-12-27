export type CompanyType = 'employer' | 'recruiter'

export interface CompanyInput {
  name: string
  type: CompanyType
}

export interface Company extends CompanyInput {
  id: number
}

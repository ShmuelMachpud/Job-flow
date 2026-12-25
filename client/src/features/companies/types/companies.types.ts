export type CompanyType = 'employer' | 'agency' | 'outsourcing'

export interface CompanyInput {
  name: string
  type: CompanyType
}

export interface Company extends CompanyInput {
  id: number
}

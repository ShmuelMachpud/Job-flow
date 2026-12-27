export const COMPANY_TYPES = ["employer", "recruiter"] as const;
export type CompanyType = (typeof COMPANY_TYPES)[number];

export interface CompanyInput {
  name: string;
  type: CompanyType;
}

export interface Company extends CompanyInput {
  id: number;
}

export const COMPANY_TYPES = ["employer", "recruiter"] as const;
export type CompanyType = (typeof COMPANY_TYPES)[number];

export interface CompanyInput {
  name: string;
  type: CompanyType;
  // The page where the company lists its open jobs. The user follows a company that has one.
  careersUrl: string | null;
  // The last date that the user looked there
  lastCheckedDate: string | null;
}

export interface Company extends CompanyInput {
  id: number;
}

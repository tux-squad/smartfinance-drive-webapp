/**
 * Infrastructure DTO matching backend JSON response for a Rate Benchmark.
 */
export interface RateBenchmarkResource {
  id?: string
  loanTermMonths?: number
  rateType?: string
  annualRate?: number
  annualEffectiveRate?: number
  currency?: string
  sourceLabel?: string
  sourceUrl?: string
  effectiveFrom?: string
  monthlyCreditLifeInsuranceRate?: number
}

/**
 * Infrastructure DTO matching backend JSON response for a Financial Entity.
 */
export interface FinancialEntityResource {
  id: string
  name: string
  ruc?: string
  logoUrl?: string
  bannerUrl?: string
  userId?: string
  rateBenchmarks?: RateBenchmarkResource[]
}

/**
 * Infrastructure DTO matching backend JSON response for SUNAT RUC validation.
 */
export interface SunatRucResource {
  ruc: string
  razonSocial: string
  estado: string
  condicion: string
  tipo?: string
  ubigeo?: string
  direccion?: string
  ciiu?: string
  isActiveAndHabido?: boolean
  isAutomotiveCiiu?: boolean
  // Legacy aliases for backward compatibility
  businessName?: string
  status?: string
  condition?: string
}

/**
 * Infrastructure DTO for creating/updating a Financial Entity.
 */
export interface CreateFinancialEntityResource {
  name: string
  ruc: string
}

export type DealershipDemoType = 'NEW_CARS' | 'USED_CARS' | 'MULTIBRAND' | 'OFFICIAL_DEALER'

export interface CreateDemoRequestResource {
  contactName: string
  dealershipName: string
  dealershipType: DealershipDemoType
  email: string
  phone?: string
  planId?: number
  notes?: string
}

export interface DemoRequestResource extends CreateDemoRequestResource {
  id: string
  noCommitment: boolean
  status: string
  createdAt?: string
}

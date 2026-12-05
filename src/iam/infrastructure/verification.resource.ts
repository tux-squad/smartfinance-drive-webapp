export interface EmailVerificationSendRequest {
  email: string
}

export interface EmailVerificationSendResponse {
  email: string
  maskedEmail: string
  sessionActive: boolean
  expiresInSeconds: number
  message: string
}

export interface EmailVerificationVerifyRequest {
  email: string
  code: string
}

export interface EmailVerificationVerifyResponse {
  verified: boolean
  email: string
  status: string
  verifiedAt: string
  verificationToken: string
  onboardingToken?: string
  message: string
}

export interface ReniecDniResponse {
  dni: string
  verificationDigit?: string
  firstNames: string
  paternalSurname: string
  maternalSurname: string
  fullLegalName: string
  department?: string
  province?: string
  district?: string
  address?: string
  fullAddress?: string
}

export interface VerifyOnboardingIdentityRequest {
  email: string
  dni: string
  fullLegalNames?: string
  dateOfBirth: string
  phoneCountryCode: string
  mobilePhone: string
  monthlyIncomeAmount: number
  monthlyIncomeCurrency: string
  employmentStatus: string
}

export type OnboardingAccountType = 'BUYER' | 'DEALERSHIP' | 'FINANCIAL_INSTITUTION'

export interface CompleteOnboardingRegistrationRequest {
  accountType: OnboardingAccountType
  email: string
  password: string
  termsAccepted?: boolean
  verificationToken: string
  // BUYER fields
  dni?: string
  fullLegalNames?: string
  dateOfBirth?: string
  phoneCountryCode?: string
  mobilePhone?: string
  monthlyIncomeAmount?: number
  monthlyIncomeCurrency?: string
  employmentStatus?: string
  // DEALERSHIP / FINANCIAL_INSTITUTION fields
  ruc?: string
  corporateEmail?: string
  corporateVerificationToken?: string
}

export interface SunatRucResponse {
  ruc: string
  razonSocial: string
  estado: string
  condicion: string
  ciiu?: string
  actividadEconomica?: string
  direccion?: string
  departamento?: string
  provincia?: string
  distrito?: string
  esAgenteRetencion?: boolean
}


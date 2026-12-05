import { BaseApi } from '@/shared/infrastructure/base-api'
import type { AxiosResponse } from 'axios'
import { iamRequestInterceptor, iamResponseErrorInterceptor } from './iam.interceptor'
import type { SignInRequestResource, SignInResponseResource, RefreshTokenRequestResource } from './sign-in.resource'
import type { SignUpRequestResource, SignUpResponseResource } from './sign-up.resource'
import type { PasswordRecoveryRequestResource, PasswordRecoveryResponseResource, PasswordResetRequestResource, PasswordResetResponseResource } from './password.resource'
import type { GoogleAuthRequestResource, GoogleAuthResponseResource } from './google-auth.resource'
import type { UserResource, UserPaginatedResponseResource, UpdateUserRoleRequestResource, RucRoleRequestResource } from './user-management.resource'

/**
 * Infrastructure API Gateway covering all 12 IAM endpoints of the SmartFinance Drive Platform.
 */
export class IamApi extends BaseApi {
  constructor() {
    super()
    // Register IAM specific HTTP interceptors
    this.addRequestInterceptor(iamRequestInterceptor, (error) => Promise.reject(error))
    this.addResponseInterceptor((response) => response, iamResponseErrorInterceptor)
  }

  /** 1.1 Registrar Nuevo Usuario */
  public signUp(resource: SignUpRequestResource): Promise<AxiosResponse<SignUpResponseResource>> {
    return this.http.post<SignUpResponseResource>('/api/v1/auth/registrations', resource)
  }

  /** 1.2 Iniciar Sesión (Obtener JWT) */
  public signIn(resource: SignInRequestResource): Promise<AxiosResponse<SignInResponseResource>> {
    return this.http.post<SignInResponseResource>('/api/v1/auth/sessions', resource)
  }

  /** 1.3 Renovar Token Access (Refresh Token) */
  public refreshToken(resource: RefreshTokenRequestResource): Promise<AxiosResponse<SignInResponseResource>> {
    return this.http.post<SignInResponseResource>('/api/v1/auth/tokens', resource)
  }

  /** 1.4 Cerrar Sesión (Revocar Token) */
  public signOut(): Promise<AxiosResponse<{ message: string }>> {
    return this.http.delete<{ message: string }>('/api/v1/auth/sessions/current')
  }

  /** 1.5 Solicitar Recuperación de Contraseña */
  public requestPasswordRecovery(resource: PasswordRecoveryRequestResource): Promise<AxiosResponse<PasswordRecoveryResponseResource>> {
    return this.http.post<PasswordRecoveryResponseResource>('/api/v1/auth/password-recoveries', resource)
  }

  /** 1.6 Restablecer Contraseña con Token */
  public resetPassword(resource: PasswordResetRequestResource): Promise<AxiosResponse<PasswordResetResponseResource>> {
    return this.http.post<PasswordResetResponseResource>('/api/v1/auth/password-resets', resource)
  }

  /** 1.7 Autenticación con Google OAuth2 */
  public signInWithGoogle(resource: GoogleAuthRequestResource): Promise<AxiosResponse<GoogleAuthResponseResource>> {
    return this.http.post<GoogleAuthResponseResource>('/api/v1/auth/google', resource)
  }

  /** 1.8 Listar Todos los Usuarios (Paginado) - Admin */
  public getUsers(page: number = 0, size: number = 20): Promise<AxiosResponse<UserPaginatedResponseResource>> {
    return this.http.get<UserPaginatedResponseResource>(`/api/v1/users?page=${page}&size=${size}`)
  }

  /** 1.9 Obtener Usuario por ID */
  public getUserById(userId: number | string): Promise<AxiosResponse<UserResource>> {
    return this.http.get<UserResource>(`/api/v1/users/${userId}`)
  }

  /** 1.10 Actualizar Rol de Usuario - Admin */
  public updateUserRole(userId: number | string, resource: UpdateUserRoleRequestResource): Promise<AxiosResponse<UserResource>> {
    return this.http.put<UserResource>(`/api/v1/users/${userId}/roles`, resource)
  }

  /** 1.11 Solicitar Rol de Concesionario (DEALER) vía RUC */
  public requestDealerRole(userId: number | string, resource: RucRoleRequestResource): Promise<AxiosResponse<UserResource>> {
    return this.http.post<UserResource>(`/api/v1/users/${userId}/dealer-role-requests`, resource)
  }

  /** 1.12 Solicitar Rol de Entidad Financiera (FINANCIAL_INSTITUTION) vía RUC */
  public requestFinancialInstitutionRole(userId: number | string, resource: RucRoleRequestResource): Promise<AxiosResponse<UserResource>> {
    return this.http.post<UserResource>(`/api/v1/users/${userId}/financial-institution-role-requests`, resource)
  }

  /** 1.13 Listar Asesores de Ventas del Concesionario */
  public getSalesAgents(): Promise<AxiosResponse<import('./sales-agent.resource').SalesAgentResource[]>> {
    return this.http.get<import('./sales-agent.resource').SalesAgentResource[]>('/api/v1/dealers/me/sales-agents')
  }

  /** 1.14 Crear Asesor de Ventas */
  public createSalesAgent(resource: import('./sales-agent.resource').CreateSalesAgentResource): Promise<AxiosResponse<import('./sales-agent.resource').SalesAgentResource>> {
    return this.http.post<import('./sales-agent.resource').SalesAgentResource>('/api/v1/dealers/me/sales-agents', resource)
  }

  /** 1.15 Actualizar Asesor de Ventas */
  public updateSalesAgent(id: string, resource: import('./sales-agent.resource').UpdateSalesAgentResource): Promise<AxiosResponse<import('./sales-agent.resource').SalesAgentResource>> {
    return this.http.put<import('./sales-agent.resource').SalesAgentResource>(`/api/v1/dealers/me/sales-agents/${id}`, resource)
  }

  /** 1.16 Reasignar Prospects entre Asesores de Ventas */
  public reassignLeads(id: string, targetAgentId: string): Promise<AxiosResponse<void>> {
    return this.http.post<void>(`/api/v1/dealers/me/sales-agents/${id}/reassign-leads`, { targetAgentId })
  }

  /** 1.17 Enviar Código OTP de Verificación de Correo */
  public sendEmailVerificationOtp(resource: import('./verification.resource').EmailVerificationSendRequest): Promise<AxiosResponse<import('./verification.resource').EmailVerificationSendResponse>> {
    return this.http.post<import('./verification.resource').EmailVerificationSendResponse>('/api/v1/auth/email-verification/send', resource)
  }

  /** 1.18 Confirmar Código OTP de Correo */
  public verifyEmailOtp(resource: import('./verification.resource').EmailVerificationVerifyRequest): Promise<AxiosResponse<import('./verification.resource').EmailVerificationVerifyResponse>> {
    return this.http.post<import('./verification.resource').EmailVerificationVerifyResponse>('/api/v1/auth/email-verification/verify', resource)
  }

  /** 1.20 Consulta RENIEC por DNI */
  public lookupDniReniec(
    dni: string,
    onboardingToken?: string | null
  ): Promise<AxiosResponse<import('./verification.resource').ReniecDniResponse>> {
    const headers = onboardingToken ? { Authorization: `Bearer ${onboardingToken}` } : undefined
    return this.http.get<import('./verification.resource').ReniecDniResponse>(`/api/v1/profiles/reniec/dni/${dni}`, { headers })
  }

  /** 1.21 Consulta SUNAT por RUC */
  public lookupRucSunat(
    ruc: string,
    onboardingToken?: string | null
  ): Promise<AxiosResponse<import('./verification.resource').SunatRucResponse>> {
    const headers = onboardingToken ? { Authorization: `Bearer ${onboardingToken}` } : undefined
    return this.http.get<import('./verification.resource').SunatRucResponse>(`/api/v1/partners/sunat/ruc/${ruc}`, { headers })
  }

  /** 1.22 Completar Verificación de Identidad en Onboarding (RENIEC DNI) */
  public verifyOnboardingIdentity(
    resource: import('./verification.resource').VerifyOnboardingIdentityRequest
  ): Promise<AxiosResponse<UserResource>> {
    return this.http.post<UserResource>('/api/v1/auth/onboarding/verify-identity', resource)
  }

  /** 1.23 Registro Atómico Todo-o-Nada (Usuario + Perfil/Empresa + JWT) */
  public completeOnboardingRegistration(
    resource: import('./verification.resource').CompleteOnboardingRegistrationRequest
  ): Promise<AxiosResponse<SignInResponseResource>> {
    return this.http.post<SignInResponseResource>('/api/v1/auth/onboarding/complete', resource)
  }
}


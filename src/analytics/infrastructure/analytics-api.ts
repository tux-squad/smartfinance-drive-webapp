import { BaseApi } from '@/shared/infrastructure/base-api'
import type { AxiosResponse } from 'axios'
import {
  DealerAnalytics,
  FinancialInstitutionAnalytics,
  AdminAnalytics
} from '../domain/analytics.entity'

export interface DealerVehicleMetricResource {
  vehicleId: string
  brand: string
  model: string
  manufactureYear: number
  status: string
  simulationsCount: number
  leadsCount: number
  testDrivesCount: number
  creditApplicationsCount: number
}

export interface ExchangeRateResource {
  baseCurrency: string
  targetCurrency: string
  buyRate: number
  sellRate: number
  effectiveRate: number
  source: string
  date: string
  fetchedAt: string
}

export interface AssignExperimentVariantResource {
  participantId: string
  experimentCode: string
}

export interface ExperimentAssignmentResource {
  id: string
  participantId: string
  experimentCode: string
  variant: 'CONTROL' | 'VARIANT_A' | 'VARIANT_B' | string
  assignedAt: string
}

export interface IngestExperimentEventResource {
  eventId: string
  experimentCode: string
  variant: 'CONTROL' | 'VARIANT_A' | 'VARIANT_B' | string
  participantId: string
  eventName: string
  platform?: 'WEB' | 'MOBILE' | 'API' | string
  metadata?: Record<string, string>
  occurredAt?: string
}

export interface ExperimentFunnelMetrics {
  experimentCode: string
  totalEvents: number
  uniqueParticipants: number
  stepCountsByVariant: Record<string, Record<string, number>>
}

export interface AnonymizedExperimentEventRow {
  eventId: string
  experimentCode: string
  variant: string
  eventName: string
  platform: string
  occurredAt: string
  metadata?: Record<string, string>
}

export class AnalyticsApi extends BaseApi {
  /**
   * 10.1 Dealer Analytics Dashboard.
   * GET /api/v1/analytics/dealer
   */
  public async getDealerAnalytics(params?: {
    dealerUserId?: string
    period?: 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'ALL_TIME' | string
  }): Promise<DealerAnalytics> {
    const response: AxiosResponse<any> = await this.http.get('/api/v1/analytics/dealer', { params })
    const d = response.data
    return new DealerAnalytics(
      d.dealerUserId || '',
      {
        totalVehicles: d.inventory?.totalVehicles ?? 0,
        availableVehicles: d.inventory?.availableVehicles ?? 0,
        reservedVehicles: d.inventory?.reservedVehicles ?? 0,
        soldVehicles: d.inventory?.soldVehicles ?? 0,
        totalInventoryValuePen: d.inventory?.totalInventoryValuePen ?? 0,
        totalInventoryValueUsd: d.inventory?.totalInventoryValueUsd ?? 0
      },
      {
        totalLeads: d.crm?.totalLeads ?? 0,
        newLeads: d.crm?.newLeads ?? 0,
        contactedLeads: d.crm?.contactedLeads ?? 0,
        qualifiedLeads: d.crm?.qualifiedLeads ?? 0,
        inNegotiationLeads: d.crm?.inNegotiationLeads ?? 0,
        closedWonLeads: d.crm?.closedWonLeads ?? 0,
        closedLostLeads: d.crm?.closedLostLeads ?? 0,
        conversionRate: d.crm?.conversionRate ?? 0
      },
      {
        totalTestDrives: d.testDrives?.totalTestDrives ?? 0,
        pendingTestDrives: d.testDrives?.pendingTestDrives ?? 0,
        confirmedTestDrives: d.testDrives?.confirmedTestDrives ?? 0,
        completedTestDrives: d.testDrives?.completedTestDrives ?? 0,
        cancelledTestDrives: d.testDrives?.cancelledTestDrives ?? 0
      },
      {
        totalApplicationsReceived: d.financing?.totalApplicationsReceived ?? 0,
        pendingApplications: d.financing?.pendingApplications ?? 0,
        approvedApplications: d.financing?.approvedApplications ?? 0,
        rejectedApplications: d.financing?.rejectedApplications ?? 0
      },
      d.period || 'ALL_TIME'
    )
  }

  /**
   * 10.2 Financial Institution Analytics Dashboard.
   * GET /api/v1/analytics/financial-institution
   */
  public async getFinancialInstitutionAnalytics(financialEntityId?: string): Promise<FinancialInstitutionAnalytics> {
    const params = financialEntityId ? { financialEntityId } : undefined
    const response: AxiosResponse<any> = await this.http.get('/api/v1/analytics/financial-institution', { params })
    const f = response.data
    return new FinancialInstitutionAnalytics(
      f.financialEntityId || '',
      f.financialEntityName || 'Entidad Financiera',
      f.totalApplicationsReceived ?? 0,
      f.underReviewApplications ?? 0,
      f.approvedApplications ?? 0,
      f.rejectedApplications ?? 0,
      f.disbursedApplications ?? 0,
      f.approvalRate ?? 0,
      f.totalRequestedVolumePen ?? 0,
      f.totalDisbursedVolumePen ?? 0,
      f.averageTea ?? 0,
      f.activeRateBenchmarksCount ?? 0,
      f.totalSimulationsCount ?? 0
    )
  }

  /**
   * 10.3 Consolidated Admin Analytics Dashboard.
   * GET /api/v1/analytics/admin
   */
  public async getAdminAnalytics(): Promise<AdminAnalytics> {
    const response: AxiosResponse<any> = await this.http.get('/api/v1/analytics/admin')
    const a = response.data
    return new AdminAnalytics(
      a.totalDealerships ?? 0,
      a.activeDealerships ?? 0,
      a.totalFinancialEntities ?? 0,
      a.totalRegisteredUsers ?? 0,
      a.totalVehiclesListed ?? 0,
      a.totalCreditApplications ?? 0,
      a.totalSimulationsRun ?? 0,
      a.totalActiveSubscriptions ?? 0,
      a.estimatedMonthlyRecurringRevenueUsd ?? 0
    )
  }

  /**
   * 10.4 Dealer Vehicle-level Metrics.
   * GET /api/v1/analytics/dealer/vehicles
   */
  public async getDealerVehicleMetrics(dealerUserId?: string): Promise<DealerVehicleMetricResource[]> {
    const response = await this.http.get<DealerVehicleMetricResource[]>('/api/v1/analytics/dealer/vehicles', {
      params: dealerUserId ? { dealerUserId } : undefined
    })
    return Array.isArray(response.data) ? response.data : []
  }

  /**
   * 10.4b Public Live USD to PEN Exchange Rate.
   * GET /api/v1/exchange-rate
   */
  public async getExchangeRate(): Promise<ExchangeRateResource> {
    const response = await this.http.get<ExchangeRateResource>('/api/v1/exchange-rate')
    return response.data
  }

  /**
   * 10.5 Assign or Retrieve Sticky Experiment Variant.
   * POST /api/v1/experiments/assignments
   */
  public async assignExperimentVariant(
    resource: AssignExperimentVariantResource
  ): Promise<ExperimentAssignmentResource> {
    const response = await this.http.post<ExperimentAssignmentResource>('/api/v1/experiments/assignments', resource)
    return response.data
  }

  /**
   * 10.6 Ingest Experiment Telemetry Event.
   * POST /api/v1/experiments/events
   */
  public async ingestExperimentEvent(
    resource: IngestExperimentEventResource
  ): Promise<{ status: string; eventId: string }> {
    const response = await this.http.post<{ status: string; eventId: string }>('/api/v1/experiments/events', resource)
    return response.data
  }

  /**
   * 10.7 Get Experiment Funnel Metrics (Admin).
   * GET /api/v1/analytics/experiments/{experimentCode}/funnel
   */
  public async getExperimentFunnel(
    experimentCode: string,
    from?: string,
    to?: string
  ): Promise<ExperimentFunnelMetrics> {
    const response = await this.http.get<ExperimentFunnelMetrics>(
      `/api/v1/analytics/experiments/${experimentCode}/funnel`,
      { params: { ...(from ? { from } : {}), ...(to ? { to } : {}) } }
    )
    return response.data
  }

  /**
   * 10.8 Export Anonymized Experiment Events (Admin).
   * GET /api/v1/analytics/experiments/{experimentCode}/export
   */
  public async exportExperimentEvents(
    experimentCode: string,
    format: 'json' | 'csv' = 'json',
    from?: string,
    to?: string
  ): Promise<AnonymizedExperimentEventRow[] | string> {
    const response = await this.http.get<AnonymizedExperimentEventRow[] | string>(
      `/api/v1/analytics/experiments/${experimentCode}/export`,
      {
        params: { format, ...(from ? { from } : {}), ...(to ? { to } : {}) },
        responseType: format === 'csv' ? 'text' : 'json'
      }
    )
    return response.data
  }

  /**
   * 10.9 Service Health Check.
   * GET /actuator/health
   */
  public async getHealthStatus(): Promise<{ status: string }> {
    const response = await this.http.get<{ status: string }>('/actuator/health')
    return response.data
  }
}

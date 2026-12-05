import { BaseApi } from '@/shared/infrastructure/base-api'
import type { AxiosResponse } from 'axios'
import type { CalculateDepreciationCommand } from '../domain/calculate-depreciation.command'
import type {
  CalculateDepreciationResource,
  DepreciationProjectionResource,
  VehicleDepreciationSummaryResource
} from './depreciation-projection.resource'
import { DepreciationAssembler } from './depreciation.assembler'
import { DepreciationProjection } from '../domain/depreciation-projection.entity'

/**
 * Infrastructure API Gateway for Depreciation Projections endpoint (/api/v1/depreciation-projections).
 * API Doc 7.1.
 */
export class ProjectionsApi extends BaseApi {
  /**
   * 7.1 Calculate vehicle technical depreciation projection (API Doc 2.33).
   * POST /api/v1/depreciation-projections
   * Body: { vehicleId, initialVehiclePriceAmount, currency, manufactureYear, motorizationType, balloonPaymentAmount }
   */
  public async calculateDepreciation(command: CalculateDepreciationCommand): Promise<DepreciationProjection> {
    const payload: CalculateDepreciationResource = {
      vehicleId: command.vehicleId,
      initialVehiclePriceAmount: command.initialVehiclePriceAmount || 25000,
      currency: command.currency || 'USD',
      manufactureYear: command.manufactureYear || new Date().getFullYear(),
      motorizationType: command.motorizationType || 'GASOLINE',
      balloonPaymentAmount: command.balloonPaymentAmount ?? 0,
      ...(command.simulationId ? { simulationId: command.simulationId } : {})
    }

    const response: AxiosResponse<DepreciationProjectionResource> = await this.http.post<DepreciationProjectionResource>(
      '/api/v1/depreciation-projections',
      payload
    )

    return DepreciationAssembler.toEntity(response.data)
  }

  /**
   * 7.2 List historical depreciation projections with pagination.
   * GET /api/v1/depreciation-projections
   */
  public async getProjections(page: number = 0, size: number = 10, sort: string = 'createdAt,desc'): Promise<DepreciationProjection[]> {
    try {
      const response: AxiosResponse<any> = await this.http.get('/api/v1/depreciation-projections', {
        params: { page, size, sort }
      })
      const items = Array.isArray(response.data) ? response.data : (response.data?.content || [])
      return items.map((item: DepreciationProjectionResource) => DepreciationAssembler.toEntity(item))
    } catch {
      return []
    }
  }

  /**
   * 7.3 Get depreciation projection by ID.
   * GET /api/v1/depreciation-projections/{id}
   */
  public async getProjectionById(id: string): Promise<DepreciationProjection> {
    const response: AxiosResponse<DepreciationProjectionResource> = await this.http.get(
      `/api/v1/depreciation-projections/${id}`
    )
    return DepreciationAssembler.toEntity(response.data)
  }

  /**
   * 7.4 Fetches existing depreciation projection by vehicle ID (API Doc 2.36).
   * GET /api/v1/depreciation-projections/vehicle/{vehicleId}
   * Falls back to user's own projections and the public vehicle summary endpoint
   * when the caller is not ROLE_ADMIN or vehicle owner (403 Access is denied).
   */
  public async getDepreciationByVehicleId(vehicleId: string): Promise<DepreciationProjection> {
    try {
      const response: AxiosResponse<any> = await this.http.get(
        `/api/v1/depreciation-projections/vehicle/${vehicleId}`
      )
      const item = Array.isArray(response.data) ? response.data[0] : (response.data?.content ? response.data.content[0] : response.data)
      if (item) {
        return DepreciationAssembler.toEntity(item)
      }
    } catch (err: any) {
      const status = err?.response?.status
      if (status !== 403 && status !== 401 && status !== 404) {
        throw err
      }
    }

    // Fallback 1: Check authenticated user's own saved projections
    const ownProjections = await this.getProjections(0, 50)
    const ownMatch = ownProjections.find((p) => p.vehicleId === vehicleId)
    if (ownMatch) {
      return ownMatch
    }

    // Fallback 2: Public summary endpoint (permitAll)
    const summary = await this.getPublicDepreciationByVehicle(vehicleId)
    if (summary && summary.available) {
      return DepreciationAssembler.toEntity({
        id: `public-${vehicleId}`,
        vehicleId,
        currency: summary.currency,
        initialVehiclePriceAmount: summary.initialVehiclePriceAmount,
        annualDepreciationRate: summary.annualDepreciationRate,
        projectedValue3YearsAmount: summary.projectedValue3YearsAmount
      })
    }

    throw new Error(
      summary?.unavailableReason ||
        'Este vehículo aún no tiene una proyección guardada. Presiona "Calcular Depreciación Tecnológica" para generarla.'
    )
  }

  /**
   * 7.4b Fetches all depreciation projections for a vehicle (API Doc 2.36).
   */
  public async getDepreciationsByVehicleId(vehicleId: string): Promise<DepreciationProjection[]> {
    const response: AxiosResponse<any> = await this.http.get(
      `/api/v1/depreciation-projections/vehicle/${vehicleId}`
    )
    const list = Array.isArray(response.data) ? response.data : (response.data?.content || [response.data].filter(Boolean))
    return list.map((item: any) => DepreciationAssembler.toEntity(item))
  }

  /**
   * 7.5 Delete historical depreciation projection by ID.
   * DELETE /api/v1/depreciation-projections/{id}
   */
  public async deleteProjection(id: string): Promise<boolean> {
    await this.http.delete(`/api/v1/depreciation-projections/${id}`)
    return true
  }

  /**
   * 7.6 Public vehicle depreciation summary for buyers and visitors.
   * GET /api/v1/depreciation-projections/public/vehicle/{vehicleId}
   */
  public async getPublicDepreciationByVehicle(vehicleId: string): Promise<VehicleDepreciationSummaryResource> {
    const response: AxiosResponse<VehicleDepreciationSummaryResource> = await this.http.get(
      `/api/v1/depreciation-projections/public/vehicle/${vehicleId}`
    )
    return response.data
  }
}

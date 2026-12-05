import { BaseApi } from '@/shared/infrastructure/base-api'
import type { AxiosResponse } from 'axios'
import { Prospect, type ProspectNote } from '../domain/prospect.entity'
import { TestDrive } from '../domain/test-drive.entity'

export interface CreateProspectCommand {
  fullName: string
  email: string
  phone: string
  interestedVehicleId?: string
  salesAgentId?: string
  monthlyIncome?: number
  downPayment?: number
  notes?: string
}

export interface ScheduleTestDriveCommand {
  vehicleId: string
  dealershipId: string
  scheduledDateTime: string
  notes?: string
  sandbox?: boolean
  reminderConsent?: boolean
}

function mapProspectNote(item: any, prospectId: string): ProspectNote {
  const noteText = item.noteText || item.content || item.note || ''
  const authorUserId = item.authorUserId || ''
  const authorName = item.authorName || (authorUserId ? `Usuario #${authorUserId}` : 'Asesor Comercial')
  return {
    id: item.id || String(Date.now()),
    prospectId,
    authorName,
    authorUserId,
    content: noteText,
    noteText,
    createdAt: item.createdAt || new Date().toISOString()
  }
}

function mapProspect(p: any, fallbackStatus = 'CONTACTED'): Prospect {
  const timelineNotes: ProspectNote[] = Array.isArray(p.notes)
    ? p.notes.map((n: any) => mapProspectNote(n, p.id))
    : []
  const summaryNote = Array.isArray(p.notes)
    ? (timelineNotes[0]?.noteText || null)
    : (p.notes || null)

  return new Prospect(
    p.id,
    p.dealerUserId || p.dealershipId || null,
    p.fullName,
    p.email,
    p.phone,
    p.interestedVehicleId || null,
    p.salesAgentId || null,
    p.status || fallbackStatus,
    Number(p.estimatedMonthlyIncome ?? p.monthlyIncome) || 0,
    Number(p.downPayment) || 0,
    summaryNote,
    p.createdAt,
    p.updatedAt,
    p.vehicleName,
    p.buyerUserId || null,
    timelineNotes,
    p.estimatedMonthlyIncome !== undefined && p.estimatedMonthlyIncome !== null ? Number(p.estimatedMonthlyIncome) : undefined,
    p.incomeCurrency || undefined,
    p.creditRiskTier || undefined,
    p.preferredFinancialEntityName || undefined
  )
}

function mapTestDrive(t: any, fallbackStatus = 'SCHEDULED'): TestDrive {
  return new TestDrive(
    t.id,
    t.buyerUserId || t.userId,
    t.dealershipId,
    t.vehicleId,
    t.scheduledDateTime,
    t.status || fallbackStatus,
    t.notes || null,
    t.createdAt,
    t.vehicleTitle,
    t.dealershipName,
    Boolean(t.reminderConsent),
    Boolean(t.reminderSent)
  )
}

/**
 * Infrastructure API Gateway for CRM Prospects & Test Drives (API Section 11).
 */
export class CrmApi extends BaseApi {
  /**
   * 11.1 Create CRM Prospect.
   * POST /api/v1/dealers/me/prospects
   */
  public async createProspect(command: CreateProspectCommand): Promise<Prospect> {
    const payload = {
      fullName: command.fullName,
      email: command.email,
      phone: command.phone,
      ...(command.interestedVehicleId ? { interestedVehicleId: command.interestedVehicleId } : {}),
      ...(command.salesAgentId ? { salesAgentId: command.salesAgentId } : {})
    }
    const response: AxiosResponse<any> = await this.http.post('/api/v1/dealers/me/prospects', payload)
    return mapProspect(response.data)
  }

  /**
   * 11.1b Create CRM Prospect from an existing Simulation (requires contactConsent == true).
   * POST /api/v1/dealers/me/prospects/from-simulation/{simulationId}
   */
  public async createProspectFromSimulation(simulationId: string): Promise<Prospect> {
    const response: AxiosResponse<any> = await this.http.post(
      `/api/v1/dealers/me/prospects/from-simulation/${simulationId}`
    )
    return mapProspect(response.data)
  }

  /**
   * 11.2 List Dealership Prospects.
   * GET /api/v1/dealers/me/prospects
   */
  public async getDealerProspects(): Promise<Prospect[]> {
    const response: AxiosResponse<any> = await this.http.get('/api/v1/dealers/me/prospects')
    const list = Array.isArray(response.data) ? response.data : (response.data?.content || [])
    return list.map((p: any) => mapProspect(p))
  }

  /**
   * 11.3 Get Prospect by ID.
   * GET /api/v1/dealers/me/prospects/{id}
   */
  public async getDealerProspectById(id: string): Promise<Prospect> {
    const response: AxiosResponse<any> = await this.http.get(`/api/v1/dealers/me/prospects/${id}`)
    return mapProspect(response.data)
  }

  /**
   * 11.4 Add Note to Prospect Timeline (3.21).
   * POST /api/v1/prospects/{id}/notes
   */
  public async addProspectNote(prospectId: string, content: string): Promise<ProspectNote> {
    const response: AxiosResponse<any> = await this.http.post(`/api/v1/prospects/${prospectId}/notes`, { noteText: content })
    return mapProspectNote({ ...response.data, noteText: response.data?.noteText || response.data?.content || content }, prospectId)
  }

  /**
   * 11.5 Get Prospect Timeline Notes (3.22).
   * GET /api/v1/prospects/{id}/timeline
   */
  public async getProspectTimeline(prospectId: string): Promise<ProspectNote[]> {
    const response: AxiosResponse<any> = await this.http.get(`/api/v1/prospects/${prospectId}/timeline`)
    const list = Array.isArray(response.data) ? response.data : []
    return list.map((item: any) => mapProspectNote(item, prospectId))
  }

  /**
   * 11.6 Update Prospect Status.
   * PATCH /api/v1/prospects/{id}/status
   */
  public async updateProspectStatus(prospectId: string, status: string): Promise<Prospect> {
    const response: AxiosResponse<any> = await this.http.patch(`/api/v1/prospects/${prospectId}/status`, { status })
    return mapProspect(response.data, status)
  }

  /**
   * 11.7 Schedule Test Drive.
   * POST /api/v1/test-drives
   */
  public async scheduleTestDrive(command: ScheduleTestDriveCommand): Promise<TestDrive> {
    const response: AxiosResponse<any> = await this.http.post('/api/v1/test-drives', command)
    return mapTestDrive(response.data)
  }

  /**
   * 11.8 List My Test Drives.
   * GET /api/v1/test-drives/me
   */
  public async getMyTestDrives(): Promise<TestDrive[]> {
    const response: AxiosResponse<any> = await this.http.get('/api/v1/test-drives/me')
    const list = Array.isArray(response.data) ? response.data : []
    return list.map((t: any) => mapTestDrive(t))
  }

  /**
   * 11.9 Get Test Drive by ID.
   * GET /api/v1/test-drives/{id}
   */
  public async getTestDriveById(id: string): Promise<TestDrive> {
    const response: AxiosResponse<any> = await this.http.get(`/api/v1/test-drives/${id}`)
    return mapTestDrive(response.data)
  }

  /**
   * 11.10 Update Test Drive Status.
   * PATCH /api/v1/test-drives/{id}/status
   */
  public async updateTestDriveStatus(id: string, status: string): Promise<TestDrive> {
    const response: AxiosResponse<any> = await this.http.patch(`/api/v1/test-drives/${id}/status`, { status })
    return mapTestDrive(response.data, status)
  }

  /**
   * 11.11 Cancel Test Drive.
   * DELETE /api/v1/test-drives/{id}
   */
  public async cancelTestDrive(id: string): Promise<void> {
    await this.http.delete(`/api/v1/test-drives/${id}`)
  }

  /**
   * 11.12 List available 1-hour test drive slots for a dealership.
   * GET /api/v1/test-drives/suggested-slots
   */
  public async getSuggestedTestDriveSlots(dealershipId: string, date?: string): Promise<string[]> {
    const response: AxiosResponse<string[]> = await this.http.get('/api/v1/test-drives/suggested-slots', {
      params: { dealershipId, ...(date ? { date } : {}) }
    })
    return Array.isArray(response.data) ? response.data : []
  }
}

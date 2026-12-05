/**
 * SunatRuc Domain Entity representing the tax validation response from SUNAT.
 */
export class SunatRuc {
  constructor(
    public readonly ruc: string,
    public readonly businessName: string,
    public readonly status: string,
    public readonly condition: string,
    public readonly tipo?: string,
    public readonly ubigeo?: string,
    public readonly direccion?: string,
    public readonly ciiu?: string,
    public readonly isActiveAndHabido?: boolean,
    public readonly isAutomotiveCiiu?: boolean
  ) {}

  get isActive(): boolean {
    return this.status.toUpperCase() === 'ACTIVO'
  }

  get isHabido(): boolean {
    return this.condition.toUpperCase() === 'HABIDO'
  }

  get isValidTaxpayer(): boolean {
    return this.isActive && this.isHabido
  }
}

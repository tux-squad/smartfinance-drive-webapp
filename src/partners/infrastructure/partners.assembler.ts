import { RateBenchmark } from '../domain/rate-benchmark.value-object'
import { FinancialEntity } from '../domain/financial-entity.entity'
import { SunatRuc } from '../domain/sunat-ruc.entity'
import type {
  RateBenchmarkResource,
  FinancialEntityResource,
  SunatRucResource
} from './financial-entity.resource'

/**
 * Static assembler mapping infrastructure resources to domain entities for Partners.
 */
export class PartnersAssembler {
  /**
   * Maps a RateBenchmarkResource to a RateBenchmark value object.
   */
  static toBenchmarkValueObject(resource: RateBenchmarkResource): RateBenchmark {
    const rate = resource.annualRate ?? resource.annualEffectiveRate ?? 0
    return new RateBenchmark(
      resource.loanTermMonths || 36,
      rate,
      resource.monthlyCreditLifeInsuranceRate || 0.05,
      resource.id,
      resource.rateType,
      resource.currency || 'PEN',
      resource.sourceLabel,
      resource.sourceUrl,
      resource.effectiveFrom
    )
  }

  /**
   * Maps a FinancialEntityResource to a FinancialEntity domain entity.
   */
  static toFinancialEntity(resource: FinancialEntityResource): FinancialEntity {
    const benchmarks = (resource.rateBenchmarks || []).map((b) =>
      PartnersAssembler.toBenchmarkValueObject(b)
    )
    return new FinancialEntity(
      resource.id,
      resource.name || '',
      resource.ruc || '',
      benchmarks,
      resource.logoUrl,
      resource.bannerUrl,
      resource.userId
    )
  }

  /**
   * Maps a SunatRucResource to a SunatRuc domain entity.
   */
  static toSunatRucEntity(resource: SunatRucResource): SunatRuc {
    return new SunatRuc(
      resource.ruc || '',
      resource.razonSocial || resource.businessName || '',
      resource.estado || resource.status || 'INACTIVO',
      resource.condicion || resource.condition || 'NO HABIDO',
      resource.tipo,
      resource.ubigeo,
      resource.direccion,
      resource.ciiu,
      resource.isActiveAndHabido,
      resource.isAutomotiveCiiu
    )
  }
}

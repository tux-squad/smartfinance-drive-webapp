<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import type { FinancialEntity } from '../../domain/financial-entity.entity'
import { useIamStore } from '@/iam/application/iam.store'

const props = defineProps<{
  entity: FinancialEntity
}>()

const emit = defineEmits<{
  (e: 'open-benchmarks', entity: FinancialEntity): void
  (e: 'edit-entity', entity: FinancialEntity): void
  (e: 'delete-entity', entity: FinancialEntity): void
}>()

const { t } = useI18n()
const iamStore = useIamStore()

const benchmarksCount = computed(() => props.entity.rateBenchmarks?.length || 0)
const minTeaRate = computed<string | null>(() => {
  const rates = (props.entity.rateBenchmarks || [])
    .map(b => Number(b.annualEffectiveRate))
    .filter(r => !isNaN(r) && r > 0)
  if (rates.length === 0) return null
  return Math.min(...rates).toFixed(1)
})

const isAdmin = computed(() => iamStore.roles.includes('ROLE_ADMIN'))
const isBankOwner = computed(() => iamStore.roles.includes('ROLE_FINANCIAL_INSTITUTION') && (props.entity.userId === String(iamStore.currentUser?.id)))
const canEdit = computed(() => isAdmin.value || isBankOwner.value)
const canDelete = computed(() => isAdmin.value)

const onOpen = () => {
  emit('open-benchmarks', props.entity)
}
</script>

<template>
  <div
    class="group flex flex-col justify-between overflow-hidden rounded-3xl border border-surface-200 dark:border-surface-800 bg-surface-0 dark:bg-surface-900 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-xl"
  >
    <!-- Top Banner (uses entity.bannerUrl or subtle slate/navy gradient) -->
    <div class="relative h-24 w-full overflow-hidden bg-gradient-to-r from-[#09152e] via-slate-800 to-blue-950">
      <img
        v-if="entity.bannerUrl"
        :src="entity.bannerUrl"
        :alt="entity.name"
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent"></div>

      <!-- Top-right Highlight Badge (Min TEA or Verified Partner) -->
      <span
        class="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur-md border"
        :class="
          minTeaRate
            ? 'bg-emerald-500/90 text-white border-emerald-300/40'
            : 'bg-white/15 text-white border-white/25'
        "
      >
        <i :class="minTeaRate ? 'pi pi-percentage text-[10px]' : 'pi pi-verified text-[10px]'"></i>
        <span>
          {{ minTeaRate ? t('partners.fromTeaBadge', { rate: minTeaRate }) : t('partners.verifiedPartnerBadge') }}
        </span>
      </span>
    </div>

    <!-- Card Content -->
    <div class="flex flex-1 flex-col justify-between px-6 pb-6">
      <!-- Overlapping Logo Badge -->
      <div class="-mt-7 relative z-10 flex items-end justify-between">
        <div class="flex h-14 w-14 items-center justify-center rounded-2xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 p-1.5 shadow-md overflow-hidden">
          <img
            v-if="entity.logoUrl"
            :src="entity.logoUrl"
            :alt="entity.name"
            class="h-full w-full object-contain rounded-xl"
          />
          <i v-else class="pi pi-building-columns text-2xl text-blue-600 dark:text-blue-400"></i>
        </div>

        <!-- Show RUC only to Admin or Entity Owner -->
        <span
          v-if="(isAdmin || isBankOwner) && entity.ruc"
          class="inline-flex items-center rounded-full bg-surface-100 dark:bg-surface-800 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-surface-600 dark:text-surface-300"
        >
          RUC: {{ entity.ruc }}
        </span>
      </div>

      <!-- Entity Name & Buyer-Oriented Summary -->
      <div class="mt-4 space-y-1.5">
        <h3 class="text-base font-extrabold text-surface-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
          {{ entity.name }}
        </h3>

        <div class="flex items-center gap-2 text-xs text-surface-500 dark:text-surface-400">
          <i class="pi pi-percentage text-emerald-500 text-[11px]"></i>
          <span>
            {{
              benchmarksCount > 0
                ? t('partners.availableTermsSummary', { count: benchmarksCount })
                : t('partners.noRatesPublishedYet')
            }}
          </span>
        </div>
      </div>

      <!-- Footer: Action Buttons -->
      <div class="mt-5 pt-4 border-t border-surface-100 dark:border-surface-800 space-y-2">
        <Button
          :label="t('partners.viewTeaRatesBtn')"
          icon="pi pi-chart-line"
          class="w-full !rounded-xl !text-xs !py-2.5 font-semibold"
          @click="onOpen"
        />
        <div v-if="canEdit || canDelete" class="flex items-center gap-2 pt-0.5">
          <Button
            v-if="canEdit"
            label="Editar"
            icon="pi pi-pencil"
            text
            severity="secondary"
            class="flex-1 !rounded-xl !text-xs !py-1.5 font-medium"
            @click="emit('edit-entity', entity)"
          />
          <Button
            v-if="canDelete"
            label="Eliminar"
            icon="pi pi-trash"
            text
            severity="danger"
            class="flex-1 !rounded-xl !text-xs !py-1.5 font-medium"
            @click="emit('delete-entity', entity)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

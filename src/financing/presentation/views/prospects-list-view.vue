<template>
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
    <!-- Header matching Dealership Portal Design -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-6">
      <div class="space-y-1">
        <h1 class="text-3xl font-extrabold tracking-tight text-gray-950">
          {{ t('prospects.title') }}
        </h1>
        <p class="text-sm text-gray-500">
          {{ t('prospects.subtitle') }}
        </p>
      </div>

      <div class="flex items-center gap-3">
        <Button
          icon="pi pi-users"
          label="Gestionar Asesores de Ventas"
          class="!rounded-xl !text-xs font-semibold"
          @click="showSalesAgentsDialog = true"
        />
      </div>
    </div>

    <!-- Sales Agents Management Dialog (3.8-3.11) -->
    <SalesAgentsManagementDialog v-model="showSalesAgentsDialog" />

    <!-- Loading State (Prospects List Skeleton) -->
    <div v-if="financingStore.isLoading || catalogStore.isLoading" aria-busy="true" class="space-y-3">
      <div
        v-for="n in 5"
        :key="n"
        class="rounded-2xl border border-surface-200 bg-surface-0 p-5 flex items-center justify-between gap-4"
      >
        <div class="space-y-2 flex-1">
          <Skeleton width="35%" height="1.1rem" />
          <Skeleton width="55%" height="0.875rem" />
        </div>
        <Skeleton width="6rem" height="1.75rem" borderRadius="999px" />
        <Skeleton width="7rem" height="2.25rem" borderRadius="10px" />
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="prospectsList.length === 0"
      class="rounded-3xl border-2 border-dashed border-gray-200 bg-white p-12 text-center max-w-lg mx-auto space-y-4"
    >
      <div class="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
        <i class="pi pi-users text-2xl"></i>
      </div>
      <h3 class="text-base font-bold text-gray-900">{{ t('prospects.emptyTitle') }}</h3>
      <p class="text-xs text-gray-500">
        {{ t('prospects.emptySubtitle') }}
      </p>
    </div>

    <!-- Prospects Table matching Screenshot Design -->
    <div v-else class="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-gray-200 bg-gray-50/50 text-xs font-bold text-gray-500">
              <th scope="col" class="py-4 px-6">{{ t('prospects.colProspect') }}</th>
              <th scope="col" class="py-4 px-6">{{ t('prospects.colVehicle') }}</th>
              <th scope="col" class="py-4 px-6">{{ t('prospects.colCreditStatus') }}</th>
              <th scope="col" class="py-4 px-6">{{ t('prospects.colIncome') }}</th>
              <th scope="col" class="py-4 px-6">{{ t('prospects.colDownPayment') }}</th>
              <th scope="col" class="py-4 px-6 text-right">{{ t('prospects.colAction') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-sm">
            <tr
              v-for="prospect in prospectsList"
              :key="prospect.id"
              class="hover:bg-gray-50/60 transition-colors"
            >
              <!-- Prospecto -->
              <td class="py-4 px-6">
                <div class="font-bold text-gray-950">{{ prospect.name }}</div>
                <div class="text-xs text-gray-400 font-medium">{{ prospect.email }}</div>
              </td>

              <!-- Vehículo de Interés -->
              <td class="py-4 px-6">
                <div class="font-semibold text-gray-900">{{ prospect.vehicleName }}</div>
                <div class="text-xs text-gray-400 font-mono">${{ prospect.vehiclePrice.toLocaleString() }} USD</div>
              </td>

              <!-- Estado Crediticio -->
              <td class="py-4 px-6">
                <span
                  :class="[
                    'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold',
                    prospect.status === 'Pre-evaluado' || prospect.status === 'Crédito Aprobado'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-[#ffe8d6] text-[#c96316]'
                  ]"
                >
                  {{ prospect.status }}
                </span>
              </td>

              <!-- Ingreso Estimado -->
              <td class="py-4 px-6 text-xs font-bold text-gray-800">
                ${{ prospect.monthlyIncome.toLocaleString() }} USD
              </td>

              <!-- Enganche -->
              <td class="py-4 px-6 text-xs text-gray-600 font-medium">
                ${{ prospect.downPayment.toLocaleString() }} USD ({{ prospect.downPaymentPercent }}%)
              </td>

              <!-- Acciones -->
              <td class="py-4 px-6 text-right">
                <router-link
                  :to="`/dealer/prospects/${prospect.id}`"
                  class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition-colors"
                >
                  <span>{{ t('buyerApplications.viewDetail') }}</span>
                  <i class="pi pi-arrow-right text-[10px]"></i>
                </router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Footer count -->
      <div class="px-6 py-3.5 bg-gray-50/60 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
        <span>{{ t('prospects.colProspect') }}: {{ prospectsList.length }}</span>
        <span>{{ t('dealerInventory.dbUpdated') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import Skeleton from 'primevue/skeleton'
import Button from 'primevue/button'
import { useCrmStore } from '@/financing/application/crm.store'
import { useFinancingStore } from '@/financing/application/financing.store'
import { useCatalogStore } from '@/catalog/application/catalog.store'
import SalesAgentsManagementDialog from '@/iam/presentation/components/sales-agents-management-dialog.vue'

const { t } = useI18n()

const crmStore = useCrmStore()
const financingStore = useFinancingStore()
const catalogStore = useCatalogStore()

const showSalesAgentsDialog = ref(false)

onMounted(async () => {
  await Promise.all([
    crmStore.fetchDealerProspects(),
    financingStore.fetchSimulations(),
    catalogStore.fetchVehicles()
  ])
})

const prospectsList = computed(() => {
  if (crmStore.prospects.length > 0) {
    return crmStore.prospects.map((p) => {
      const v = catalogStore.vehicles.find(car => car.id === p.interestedVehicleId)
      return {
        id: p.id,
        name: p.fullName,
        email: p.email,
        vehicleName: v?.displayName || p.vehicleName || 'Vehículo de Interés',
        vehiclePrice: v?.priceAmount || 0,
        status: p.statusLabel,
        monthlyIncome: p.monthlyIncome || 0,
        downPayment: p.downPayment || 0,
        downPaymentPercent: p.downPayment && v?.priceAmount ? Math.round((p.downPayment / v.priceAmount) * 100) : 0
      }
    })
  }

  return []
})
</script>

<style scoped>
</style>

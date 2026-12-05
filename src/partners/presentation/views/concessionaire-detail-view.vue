<template>
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
    <!-- Loading State (Dealership Detail Skeleton) -->
    <div v-if="isLoading" aria-busy="true" class="space-y-6">
      <div class="rounded-2xl border border-surface-200 bg-surface-0 p-6 sm:p-8 flex items-center gap-5">
        <Skeleton width="4rem" height="4rem" borderRadius="12px" />
        <div class="space-y-2 flex-1">
          <Skeleton width="45%" height="1.5rem" />
          <Skeleton width="65%" height="1rem" />
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div v-for="n in 3" :key="n" class="rounded-2xl border border-surface-200 bg-surface-0 overflow-hidden">
          <Skeleton width="100%" height="11rem" borderRadius="0" />
          <div class="p-4 space-y-2">
            <Skeleton width="60%" height="1.15rem" />
            <Skeleton width="40%" height="1rem" />
          </div>
        </div>
      </div>
    </div>

    <template v-else>
      <!-- Dealership Header Card matching Mockup Image 1 -->
      <div class="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
        <div class="flex flex-col sm:flex-row sm:items-center gap-5">
          <!-- Icon Box -->
          <div class="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 shrink-0">
            <i class="pi pi-building text-3xl"></i>
          </div>

          <!-- Dealership Details -->
          <div class="space-y-2">
            <div class="flex flex-wrap items-center gap-3">
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-950">
                {{ currentEntity?.name || t('dealershipDetail.defaultName') }}
              </h1>
              <span class="inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold bg-primary text-white shadow-xs">
                {{ t('dealershipDetail.verifiedBadge') }}
              </span>
            </div>

            <div class="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
              <i class="pi pi-map-marker text-gray-400"></i>
              <span>{{ locationText }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Filter Bar matching Mockup Image 1 -->
      <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <!-- Condición -->
          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold text-gray-600 uppercase tracking-wider">
              {{ t('dealershipDetail.conditionLabel') }}
            </label>
            <select
              v-model="conditionFilter"
              class="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="">{{ t('dealershipDetail.allConditions') }}</option>
              <option value="NEW">{{ t('dealershipDetail.new') }}</option>
              <option value="USED">{{ t('dealershipDetail.used') }}</option>
            </select>
          </div>

          <!-- Marca -->
          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold text-gray-600 uppercase tracking-wider">
              {{ t('dealershipDetail.brandLabel') }}
            </label>
            <select
              v-model="brandFilter"
              class="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="">{{ t('dealershipDetail.allBrands') }}</option>
              <option v-for="brand in availableBrands" :key="brand" :value="brand">
                {{ brand }}
              </option>
            </select>
          </div>

          <!-- Rango de Precio -->
          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold text-gray-600 uppercase tracking-wider">
              {{ t('dealershipDetail.priceRangeLabel') }}
            </label>
            <select
              v-model="priceRangeFilter"
              class="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="">{{ t('dealershipDetail.anyPrice') }}</option>
              <option value="0-20000">$0 - $20,000 USD</option>
              <option value="20000-35000">$20,000 - $35,000 USD</option>
              <option value="35000-999999">$35,000+ USD</option>
            </select>
          </div>

          <!-- Botón Buscar -->
          <div>
            <button
              type="button"
              @click="applyFilters"
              class="w-full py-2.5 px-4 rounded-xl bg-[#1e40af] hover:bg-[#1d4ed8] text-white font-bold text-xs shadow-xs transition-colors"
            >
              {{ t('dealershipDetail.searchBtn') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-if="filteredVehicles.length === 0"
        class="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white p-12 text-center"
      >
        <div class="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 mb-3">
          <i class="pi pi-car text-2xl"></i>
        </div>
        <h3 class="text-base font-bold text-gray-900">
          {{ t('dealershipDetail.emptyTitle') }}
        </h3>
        <p class="mt-1 text-xs text-gray-500 max-w-sm">
          {{ t('dealershipDetail.emptyDesc') }}
        </p>
      </div>

      <!-- Vehicles Grid matching Mockup Image 1 -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          v-for="vehicle in filteredVehicles"
          :key="vehicle.id"
          class="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
        >
          <!-- Thumbnail Media -->
          <div class="relative h-44 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden">
            <img
              v-if="vehicle.imagePath"
              :src="vehicle.imagePath"
              :alt="vehicle.displayName"
              class="w-full h-full object-cover"
              loading="lazy"
            />
            <div v-else class="flex flex-col items-center justify-center text-gray-300">
              <i class="pi pi-car text-4xl text-blue-900/20"></i>
              <span class="text-[10px] font-semibold text-gray-400 mt-1 uppercase">{{ vehicle.brand }}</span>
            </div>
          </div>

          <!-- Card Content -->
          <div class="p-4 space-y-3 flex-1 flex flex-col justify-between">
            <div class="space-y-1">
              <h3 class="text-sm font-bold text-gray-900 leading-snug">
                {{ vehicle.brand }} {{ vehicle.model }} {{ vehicle.manufactureYear }}
              </h3>
              <div class="text-base font-extrabold text-[#09152e] dark:text-surface-0">
                {{ vehicle.formattedPrice }}
              </div>
              <div class="flex items-center gap-1 text-[11px] text-gray-500">
                <i class="pi pi-map-marker text-gray-400 text-[10px]"></i>
                <span>{{ t('dealershipDetail.peru') }} · {{ vehicle.condition === 'NEW' ? '0 km' : t('dealershipDetail.certified') }}</span>
              </div>
            </div>

            <div class="pt-1">
              <button
                type="button"
                @click="goToDetail(vehicle.id)"
                class="w-full py-2 px-3 rounded-xl bg-primary hover:bg-primary-emphasis text-white font-semibold text-xs text-center shadow-xs transition-colors"
              >
                {{ t('dealershipDetail.viewDetailsBtn') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Skeleton from 'primevue/skeleton'
import { usePartnersStore } from '@/partners/application/partners.store'
import { useCatalogStore } from '@/catalog/application/catalog.store'
import type { FinancialEntity } from '@/partners/domain/financial-entity.entity'
import type { Dealership } from '@/partners/domain/dealership.entity'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const partnersStore = usePartnersStore()
const catalogStore = useCatalogStore()

const isLoading = ref(true)
const conditionFilter = ref<string>('')
const brandFilter = ref<string>('')
const priceRangeFilter = ref<string>('')
const specificDealership = ref<Dealership | null>(null)

const entityId = computed(() => route.params.id as string)

const currentEntity = computed(() => {
  if (specificDealership.value) {
    return {
      id: specificDealership.value.id,
      name: specificDealership.value.name,
      ruc: specificDealership.value.ruc,
      description: specificDealership.value.description
    }
  }
  return partnersStore.financialEntities.find(e => e.id === entityId.value)
})

const locationText = computed(() => {
  if (currentEntity.value?.ruc) {
    return t('dealershipDetail.hqLocation', { ruc: currentEntity.value.ruc })
  }
  return t('dealershipDetail.defaultLocation')
})

const loadData = async (id: string) => {
  isLoading.value = true
  try {
    const [dealer] = await Promise.all([
      partnersStore.fetchDealershipById(id),
      partnersStore.fetchFinancialEntities(),
      partnersStore.fetchDealershipVehicles(id),
      catalogStore.fetchVehicles()
    ])
    specificDealership.value = dealer
  } finally {
    isLoading.value = false
  }
}

onMounted(async () => {
  if (entityId.value) {
    await loadData(entityId.value)
  }
})

watch(entityId, async (newId) => {
  if (newId) {
    await loadData(newId)
  }
})

// 3.18 / 4.13 Dealership Vehicles Source
const baseVehicles = computed(() => {
  if (partnersStore.dealershipVehicles && partnersStore.dealershipVehicles.length > 0) {
    return partnersStore.dealershipVehicles.map((v: any) => ({
      id: v.id,
      brand: v.brand || 'Toyota',
      model: v.model || 'Modelo',
      manufactureYear: v.manufactureYear || 2024,
      condition: v.condition || 'NEW',
      priceAmount: Number(v.priceAmount) || 0,
      formattedPrice: v.formattedPrice || `$${(Number(v.priceAmount) || 0).toLocaleString()} USD`,
      imagePath: v.imagePath || '',
      displayName: v.displayName || `${v.brand} ${v.model}`,
      financialEntityId: v.financialEntityId || entityId.value
    }))
  }

  // Fallback to catalogStore vehicles matching this entity
  const matched = catalogStore.vehicles.filter(v => v.financialEntityId === entityId.value)
  return matched.length > 0 ? matched : catalogStore.vehicles
})

const availableBrands = computed(() => {
  const brands = new Set(baseVehicles.value.map(v => v.brand).filter(Boolean))
  return Array.from(brands)
})

const filteredVehicles = computed(() => {
  return baseVehicles.value.filter(v => {
    const matchesCondition = !conditionFilter.value || v.condition === conditionFilter.value
    const matchesBrand = !brandFilter.value || v.brand.toLowerCase() === brandFilter.value.toLowerCase()

    let matchesPrice = true
    if (priceRangeFilter.value) {
      const parts = priceRangeFilter.value.split('-').map(Number)
      const min = parts[0] ?? 0
      const max = parts[1] ?? Infinity
      matchesPrice = v.priceAmount >= min && v.priceAmount <= max
    }

    return matchesCondition && matchesBrand && matchesPrice
  })
})

const applyFilters = () => {
  // Filters reactive automatically
}

const goToDetail = (id: string) => {
  router.push(`/vehicles/${id}`)
}
</script>

<style scoped>
</style>

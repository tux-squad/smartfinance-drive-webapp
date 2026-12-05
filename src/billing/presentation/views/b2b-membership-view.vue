<template>
  <div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
    <!-- Header matching Mockup Screenshot 3 -->
    <div class="border-b border-gray-100 pb-6 space-y-1">
      <h1 class="text-3xl font-extrabold tracking-tight text-gray-950">
        {{ t('b2bMembership.title') }}
      </h1>
      <p class="text-sm text-gray-500">
        {{ t('b2bMembership.subtitle') }}
      </p>
    </div>

    <!-- Feedback Message -->
    <div
      v-if="feedbackMessage"
      class="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-xs text-emerald-800 flex items-center justify-between"
    >
      <div class="flex items-center gap-2">
        <i class="pi pi-check-circle text-emerald-600"></i>
        <span>{{ feedbackMessage }}</span>
      </div>
      <button type="button" @click="feedbackMessage = null" class="text-emerald-500 hover:text-emerald-800">
        <i class="pi pi-times text-xs"></i>
      </button>
    </div>

    <!-- Loading State (Subscription Card Skeleton) -->
    <div v-if="billingStore.isLoading" aria-busy="true" class="bg-surface-0 dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 p-8 sm:p-10 space-y-6">
      <div class="flex items-center justify-between border-b border-surface-100 dark:border-surface-800 pb-6">
        <Skeleton width="14rem" height="2rem" />
        <Skeleton width="8rem" height="1.25rem" />
      </div>
      <Skeleton width="100%" height="5.5rem" borderRadius="12px" />
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Skeleton v-for="n in 3" :key="n" height="3.5rem" borderRadius="10px" />
      </div>
      <div class="flex gap-3 pt-2">
        <Skeleton width="12rem" height="2.75rem" borderRadius="10px" />
        <Skeleton width="12rem" height="2.75rem" borderRadius="10px" />
      </div>
    </div>

    <!-- Main Subscription Card matching Mockup Screenshot 3 -->
    <div v-else class="bg-white rounded-3xl border border-gray-200 p-8 sm:p-10 shadow-xs space-y-8">
      <!-- Card Header: Plan Name, Status Badge, Next Billing Date -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-6">
        <div class="flex items-center gap-3.5 flex-wrap">
          <h2 class="text-2xl font-extrabold text-gray-950">
            {{ planName }}
          </h2>
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
            {{ subscriptionStatus }}
          </span>
        </div>

        <div class="text-xs text-gray-400 font-medium">
          {{ t('b2bMembership.nextBilling') }} <span class="font-bold text-gray-700">{{ nextBillingDate }}</span>
        </div>
      </div>

      <!-- Return on Investment Highlight Box matching Mockup Screenshot 3 & 8.12 Metrics -->
      <div class="bg-blue-50/60 border border-primary/20 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-xl bg-white text-primary shadow-2xs border border-primary/20 flex items-center justify-center font-bold text-lg shrink-0">
            <i class="pi pi-chart-bar"></i>
          </div>
          <div class="space-y-0.5">
            <div class="text-xs font-bold text-gray-900">
              {{ t('b2bMembership.roiTitle', { roi: roiValue }) }}
            </div>
            <div class="text-xs text-gray-700">
              {{ t('b2bMembership.leadsGenerated', { leads: totalLeadsCount, conv: conversionRateValue }) }}
            </div>
          </div>
        </div>

        <div class="flex items-center gap-4 text-xs font-semibold text-gray-600 self-end md:self-auto shrink-0 bg-white/80 px-4 py-2 rounded-xl border border-primary/15">
          <div class="text-center">
            <span class="block font-black text-gray-900">{{ vehicleViewsCount }}</span>
            <span class="text-[10px] text-gray-400 font-medium">{{ t('b2bMembership.viewsLabel') }}</span>
          </div>
          <div class="w-px h-6 bg-gray-200"></div>
          <div class="text-center">
            <span class="block font-black text-gray-900">{{ activeListingsCount }}</span>
            <span class="text-[10px] text-gray-400 font-medium">{{ t('b2bMembership.activeCarsLabel') }}</span>
          </div>
        </div>
      </div>

      <!-- Details Grid: Included Features & Monthly Cost -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-start pt-2">
        <!-- Left Column: Incluido en tu plan (approx 7 cols) -->
        <div class="md:col-span-7 space-y-3.5">
          <h3 class="text-xs font-bold uppercase tracking-wider text-gray-400">
            {{ t('b2bMembership.includedTitle') }}
          </h3>

          <ul class="space-y-2.5 text-xs text-gray-700 font-medium">
            <li class="flex items-center gap-2.5">
              <i class="pi pi-check text-primary font-bold text-xs"></i>
              <span>{{ t('b2bMembership.featListings', { max: maxListings }) }}</span>
            </li>
            <li class="flex items-center gap-2.5">
              <i class="pi pi-check text-primary font-bold text-xs"></i>
              <span>{{ t('b2bMembership.featSimulations', { max: maxSimulations }) }}</span>
            </li>
            <li class="flex items-center gap-2.5">
              <i class="pi pi-check text-primary font-bold text-xs"></i>
              <span>{{ t('b2bMembership.featCrm') }}</span>
            </li>
          </ul>
        </div>

        <!-- Right Column: Costo Mensual (approx 5 cols) -->
        <div class="md:col-span-5 space-y-2">
          <h3 class="text-xs font-bold uppercase tracking-wider text-gray-400">
            {{ t('b2bMembership.monthlyCostTitle') }}
          </h3>
          <div class="flex items-baseline gap-1.5">
            <span class="text-4xl font-extrabold text-gray-950">${{ planPrice }}</span>
            <span class="text-xs text-gray-500 font-medium">{{ t('b2bMembership.perMonth') }}</span>
          </div>
        </div>
      </div>

      <!-- Action Buttons matching Mockup Screenshot 3 -->
      <div class="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 flex-wrap">
        <button
          type="button"
          @click="isChangePlanOpen = true"
          class="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#09152e] hover:bg-blue-900 text-white font-semibold text-xs shadow-xs transition-colors flex items-center justify-center gap-2"
        >
          <i class="pi pi-sync text-xs"></i>
          <span>{{ t('b2bMembership.changePlanBtn') }}</span>
        </button>

        <button
          v-if="iamStore.isAuthenticated"
          type="button"
          @click="handleDownloadInvoice(billingStore.invoices[0]?.id)"
          class="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary hover:bg-primary-emphasis text-white font-semibold text-xs shadow-xs transition-colors flex items-center justify-center gap-2"
        >
          <i class="pi pi-download text-xs"></i>
          <span>{{ t('b2bMembership.downloadPdf') }}</span>
        </button>

        <button
          v-if="iamStore.isAuthenticated"
          type="button"
          @click="handleManagePayment"
          class="w-full sm:w-auto text-xs font-bold text-gray-900 hover:text-blue-600 transition-colors py-2 flex items-center justify-center gap-1.5"
        >
          <span>{{ t('b2bMembership.invoicesSubtitle') }}</span>
          <i class="pi pi-external-link text-[10px]"></i>
        </button>

        <button
          v-if="billingStore.hasSubscription"
          type="button"
          @click="handleCancelSubscription"
          :disabled="isCancelling"
          class="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 sm:ml-auto"
        >
          <i v-if="isCancelling" class="pi pi-spin pi-spinner text-xs"></i>
          <i v-else class="pi pi-times-circle text-xs"></i>
          <span>{{ t('b2bMembership.cancelBtn') }}</span>
        </button>
      </div>
    </div>

    <!-- Modal Cambiar Plan / Suscripción Directa (2.50 createSubscription) -->
    <Dialog
      v-model:visible="isChangePlanOpen"
      modal
      :header="t('b2bMembership.plansModalHeader')"
      :style="{ width: '680px', maxWidth: '95vw' }"
      :dismissableMask="true"
    >
      <div class="space-y-4 pt-2">
        <div class="flex items-center justify-between pb-1">
          <p class="text-xs text-gray-500">
            {{ t('b2bMembership.plansModalSubtitle') }}
          </p>
          <Button
            v-if="isAdmin"
            :label="t('b2bMembership.newPlanBtn')"
            icon="pi pi-plus"
            size="small"
            class="!text-xs !rounded-xl !bg-emerald-600 !border-emerald-600 text-white shrink-0"
            @click="isCreatePlanOpen = true"
          />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="plan in availablePlans"
            :key="plan.id"
            :class="[
              'p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4',
              billingStore.currentSubscription?.planId === plan.id
                ? 'border-primary bg-blue-50/40 ring-2 ring-primary/20'
                : 'border-gray-200 bg-white hover:border-gray-300'
            ]"
          >
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <h4 class="font-extrabold text-sm text-gray-950">{{ plan.name }}</h4>
                <span
                  v-if="billingStore.currentSubscription?.planId === plan.id"
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-primary"
                >
                  {{ t('b2bMembership.currentPlanBadge') }}
                </span>
              </div>
              <div class="flex items-baseline gap-1">
                <span class="text-2xl font-black text-gray-900">${{ plan.price }}</span>
                <span class="text-xs text-gray-500 font-medium">/ {{ plan.billingCycle === 'ANNUAL' ? t('b2bMembership.perYear') : t('b2bMembership.perMonthShort') }}</span>
              </div>
              <p class="text-xs text-gray-600 leading-relaxed">{{ plan.description || t('b2bMembership.defaultPlanDesc') }}</p>
              
              <ul class="space-y-1.5 pt-2 text-xs text-gray-700">
                <li class="flex items-center gap-2">
                  <i class="pi pi-check text-primary text-[10px]"></i>
                  <span>{{ t('b2bMembership.upToVehicles', { max: plan.maxVehicleListings }) }}</span>
                </li>
                <li class="flex items-center gap-2">
                  <i class="pi pi-check text-primary text-[10px]"></i>
                  <span>{{ t('b2bMembership.upToSimulations', { max: plan.maxSimulationsPerMonth }) }}</span>
                </li>
              </ul>
            </div>

            <div class="space-y-2 pt-2">
              <Button
                :label="billingStore.currentSubscription?.planId === plan.id ? t('b2bMembership.activePlanBtn') : t('b2bMembership.activateDirectBtn')"
                :icon="billingStore.currentSubscription?.planId === plan.id ? 'pi pi-check' : 'pi pi-arrow-right'"
                :disabled="billingStore.currentSubscription?.planId === plan.id"
                :loading="subscribingPlanId === plan.id"
                class="w-full !rounded-xl !text-xs font-semibold !py-2.5"
                :class="billingStore.currentSubscription?.planId === plan.id ? '!bg-gray-100 !text-gray-500 !border-gray-200' : ''"
                @click="handleDirectSubscribe(plan.id)"
              />
              <Button
                :label="t('b2bMembership.viewTechDetailBtn')"
                icon="pi pi-info-circle"
                text
                severity="secondary"
                class="w-full !rounded-xl !text-xs !py-1 text-gray-500"
                @click="handleViewPlanDetail(plan.id)"
              />
            </div>
          </div>
        </div>

        <div class="flex justify-end pt-2 border-t border-gray-100">
          <Button :label="t('shared.close')" text severity="secondary" @click="isChangePlanOpen = false" class="!text-xs" />
        </div>
      </div>
    </Dialog>

    <!-- Modal Detalle de Plan (8.2 / 2.49 getPlanById) -->
    <Dialog
      v-model:visible="isDetailPlanOpen"
      modal
      :header="t('b2bMembership.detailModalHeader')"
      :style="{ width: '520px', maxWidth: '95vw' }"
      :dismissableMask="true"
    >
      <div v-if="selectedPlanDetail" class="space-y-4 pt-2">
        <div class="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-2">
          <div class="flex items-center justify-between">
            <h4 class="font-extrabold text-base text-gray-900">{{ selectedPlanDetail.name }}</h4>
            <span class="text-lg font-black text-emerald-600">${{ selectedPlanDetail.price }} / {{ selectedPlanDetail.billingCycle }}</span>
          </div>
          <p class="text-xs text-gray-600 leading-relaxed">{{ selectedPlanDetail.description }}</p>
        </div>

        <div class="grid grid-cols-2 gap-3 text-xs">
          <div class="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span class="text-gray-400 block mb-0.5">{{ t('b2bMembership.vehicleLimitLabel') }}</span>
            <span class="font-bold text-gray-900 text-sm">{{ t('b2bMembership.unitsCount', { count: selectedPlanDetail.maxVehicleListings }) }}</span>
          </div>
          <div class="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span class="text-gray-400 block mb-0.5">{{ t('b2bMembership.simsPerMonthLabel') }}</span>
            <span class="font-bold text-gray-900 text-sm">{{ t('b2bMembership.calculationsCount', { count: selectedPlanDetail.maxSimulationsPerMonth }) }}</span>
          </div>
        </div>

        <div class="flex justify-end pt-2 border-t border-gray-100">
          <Button :label="t('shared.close')" text severity="secondary" @click="isDetailPlanOpen = false" class="!text-xs" />
        </div>
      </div>
    </Dialog>

    <!-- Modal Crear Nuevo Plan (8.3 / #98 createPlan - Admin) -->
    <Dialog
      v-model:visible="isCreatePlanOpen"
      modal
      :header="t('b2bMembership.createPlanModalHeader')"
      :style="{ width: '520px', maxWidth: '95vw' }"
      :dismissableMask="true"
    >
      <form @submit.prevent="handleCreatePlan" class="space-y-4 pt-2">
        <div>
          <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('b2bMembership.planNameLabel') }}</label>
          <InputText v-model="newPlanForm.name" class="w-full text-xs" :placeholder="t('b2bMembership.planNamePlaceholder')" required />
        </div>
        <div>
          <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('b2bMembership.planDescLabel') }}</label>
          <InputText v-model="newPlanForm.description" class="w-full text-xs" :placeholder="t('b2bMembership.planDescPlaceholder')" required />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('b2bMembership.monthlyPriceLabel') }}</label>
            <InputNumber v-model="newPlanForm.price" class="w-full text-xs" :min="1" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('b2bMembership.billingCycleLabel') }}</label>
            <select v-model="newPlanForm.billingCycle" class="w-full text-xs p-2.5 border border-gray-200 rounded-xl bg-white">
              <option value="MONTHLY">{{ t('b2bMembership.cycleMonthly') }}</option>
              <option value="ANNUAL">{{ t('b2bMembership.cycleAnnual') }}</option>
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('b2bMembership.maxVehiclesLabel') }}</label>
            <InputNumber v-model="newPlanForm.maxVehicleListings" class="w-full text-xs" :min="1" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('b2bMembership.maxSimsLabel') }}</label>
            <InputNumber v-model="newPlanForm.maxSimulationsPerMonth" class="w-full text-xs" :min="1" required />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-4 border-t border-gray-100">
          <Button :label="t('shared.cancel')" text severity="secondary" @click="isCreatePlanOpen = false" class="!text-xs" />
          <Button type="submit" :label="t('b2bMembership.createPlanBtn')" icon="pi pi-check" :loading="isCreatingPlan" class="!text-xs !bg-emerald-600 !border-emerald-600" />
        </div>
      </form>
    </Dialog>

    <!-- Recent Invoices Summary Card (Directly from API /api/v1/billing/invoices/me) -->
    <div v-if="billingStore.invoices.length > 0" class="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-bold text-gray-900">{{ t('b2bMembership.invoicesTitle') }}</h3>
        <span class="text-xs text-gray-400 font-medium">{{ billingStore.invoices.length }}</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="border-b border-gray-100 text-gray-400 font-bold pb-2">
              <th class="py-2">{{ t('b2bMembership.colReceipt') }}</th>
              <th class="py-2">{{ t('b2bMembership.colAmount') }}</th>
              <th class="py-2">{{ t('b2bMembership.colStatus') }}</th>
              <th class="py-2 text-right">{{ t('b2bMembership.colAction') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="inv in billingStore.invoices" :key="inv.id">
              <td class="py-3 font-mono font-medium text-gray-800">FAC-{{ String(inv.id).padStart(6, '0') }}</td>
              <td class="py-3 font-bold text-gray-900">${{ inv.amount.toFixed(2) }} {{ inv.currency }}</td>
              <td class="py-3">
                <span
                  :class="[
                    'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold',
                    inv.status === 'PAID'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  ]"
                >
                  {{ inv.status }}
                </span>
              </td>
              <td class="py-3 text-right space-x-3">
                <button
                  v-if="inv.status !== 'PAID'"
                  type="button"
                  @click="handleReconcileInvoice(inv.id)"
                  class="text-emerald-600 hover:text-emerald-800 font-bold"
                >
                  {{ t('b2bMembership.reconcileBtn') }}
                </button>
                <button
                  type="button"
                  @click="handleDownloadInvoice(inv.id)"
                  class="text-blue-600 hover:text-blue-800 font-bold inline-flex items-center gap-1"
                >
                  <i class="pi pi-download text-[10px]"></i>
                  <span>PDF</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Skeleton from 'primevue/skeleton'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import { useBillingStore } from '../../application/billing.store'
import { useIamStore } from '@/iam/application/iam.store'
import { useAppToast } from '@/shared/application/use-app-toast'
import type { BillingPlan } from '../../domain/subscription.entity'

const { t } = useI18n()
const router = useRouter()
const toast = useAppToast()
const billingStore = useBillingStore()
const iamStore = useIamStore()
const isAdmin = computed(() => iamStore.roles.includes('ROLE_ADMIN'))

const feedbackMessage = ref<string | null>(null)
const isChangePlanOpen = ref(false)
const subscribingPlanId = ref<number | null>(null)

// Plan Detail State (8.2 getPlanById)
const isDetailPlanOpen = ref(false)
const selectedPlanDetail = ref<BillingPlan | null>(null)

const handleViewPlanDetail = async (planId: number) => {
  isDetailPlanOpen.value = true
  selectedPlanDetail.value = await billingStore.fetchPlanDetails(planId)
}

// Create Plan State (8.3 createPlan - Admin)
const isCreatePlanOpen = ref(false)
const isCreatingPlan = ref(false)
const newPlanForm = reactive({
  name: '',
  description: '',
  price: 99,
  currency: 'USD',
  billingCycle: 'MONTHLY',
  maxVehicleListings: 50,
  maxSimulationsPerMonth: 200
})

const handleCreatePlan = async () => {
  isCreatingPlan.value = true
  try {
    const created = await billingStore.createPlan({
      name: newPlanForm.name,
      description: newPlanForm.description,
      price: newPlanForm.price,
      currency: newPlanForm.currency,
      billingCycle: newPlanForm.billingCycle,
      maxVehicleListings: newPlanForm.maxVehicleListings,
      maxSimulationsPerMonth: newPlanForm.maxSimulationsPerMonth
    })
    if (created) {
      feedbackMessage.value = t('b2bMembership.planCreatedSuccess', { name: created.name })
      toast.success(feedbackMessage.value)
      isCreatePlanOpen.value = false
      newPlanForm.name = ''
      newPlanForm.description = ''
      await billingStore.fetchBillingData()
    } else {
      feedbackMessage.value = billingStore.error || t('b2bMembership.planCreateError')
      toast.error(feedbackMessage.value)
    }
  } finally {
    isCreatingPlan.value = false
  }
}

const availablePlans = computed(() => {
  if (billingStore.plans.length > 0) return billingStore.plans
  return [
    {
      id: 1,
      name: 'Plan Profesional Dealer',
      price: 189,
      description: 'Ideal para concesionarias medianas en crecimiento.',
      billingCycle: 'MONTHLY',
      maxVehicleListings: 100,
      maxSimulationsPerMonth: 500
    },
    {
      id: 2,
      name: 'Plan Corporativo Platinum',
      price: 349,
      description: 'Para grandes redes de concesionarias con alto volumen.',
      billingCycle: 'MONTHLY',
      maxVehicleListings: 500,
      maxSimulationsPerMonth: 2500
    }
  ]
})

const handleDirectSubscribe = async (planId: number) => {
  if (!iamStore.isAuthenticated) {
    toast.info(t('b2bMembership.authRequiredForBilling'))
    isChangePlanOpen.value = false
    router.push({ name: 'sign-in', query: { redirect: '/billing' } })
    return
  }
  subscribingPlanId.value = planId
  try {
    const sub = await billingStore.createSubscription(planId, true)
    if (sub) {
      feedbackMessage.value = t('b2bMembership.directSubSuccess', { id: planId })
      toast.success(feedbackMessage.value)
      isChangePlanOpen.value = false
    } else {
      feedbackMessage.value = billingStore.error || t('b2bMembership.directSubError')
      toast.error(feedbackMessage.value)
    }
  } finally {
    subscribingPlanId.value = null
  }
}

const planName = computed(() => {
  return billingStore.activePlan?.name || t('b2bMembership.noPlanAssigned')
})

const planPrice = computed(() => {
  return billingStore.activePlan?.price ?? 0
})

const maxListings = computed(() => {
  return billingStore.activePlan?.maxVehicleListings ?? 0
})

const maxSimulations = computed(() => {
  return billingStore.activePlan?.maxSimulationsPerMonth ?? 0
})

const totalLeadsCount = computed(() => {
  return billingStore.dealerMetrics?.totalLeadsGenerated ?? 0
})

const conversionRateValue = computed(() => {
  return billingStore.dealerMetrics?.conversionRate ?? 0
})

const vehicleViewsCount = computed(() => {
  return billingStore.dealerMetrics?.totalVehicleViews ?? 0
})

const activeListingsCount = computed(() => {
  return billingStore.dealerMetrics?.activeListingsCount ?? 0
})

const roiValue = computed(() => {
  return billingStore.dealerMetrics?.membershipRoi || '0.0x'
})

const subscriptionStatus = computed(() => {
  if (billingStore.currentSubscription?.status === 'ACTIVE') {
    return t('b2bMembership.activeStatusLabel')
  }
  return billingStore.currentSubscription?.status || t('b2bMembership.noSubscriptionStatus')
})

const nextBillingDate = computed(() => {
  if (billingStore.currentSubscription?.currentPeriodEnd) {
    return new Date(billingStore.currentSubscription.currentPeriodEnd).toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'long'
    })
  }
  return '15 de Octubre'
})

onMounted(async () => {
  await billingStore.fetchBillingData()
})

const handleDownloadInvoice = async (invoiceId?: number) => {
  const id = invoiceId || billingStore.invoices[0]?.id || 1048
  feedbackMessage.value = `Descargando comprobante fiscal electrónico FAC-${String(id).padStart(6, '0')} en PDF...`
  await billingStore.downloadInvoicePdf(id)
}

const handleReconcileInvoice = async (invoiceId: number) => {
  feedbackMessage.value = `Conciliando comprobante FAC-${String(invoiceId).padStart(6, '0')}...`
  const success = await billingStore.reconcileInvoice(invoiceId, 'PAID')
  if (success) {
    feedbackMessage.value = `Factura FAC-${String(invoiceId).padStart(6, '0')} conciliada y marcada como pagada con éxito.`
  }
}

const handleManagePayment = async () => {
  const url = await billingStore.getCheckoutUrl()
  if (url) {
    window.open(url, '_blank')
  } else {
    feedbackMessage.value = 'Redirigiendo a la pasarela segura de actualización de tarjetas de crédito...'
  }
}

const isCancelling = ref(false)
const handleCancelSubscription = async () => {
  if (!window.confirm('¿Está seguro de que desea cancelar su suscripción B2B activa?')) return
  isCancelling.value = true
  try {
    const success = await billingStore.cancelCurrentSubscription()
    if (success) {
      feedbackMessage.value = t('b2bMembership.cancelSuccess')
      toast.success(feedbackMessage.value)
      await billingStore.fetchBillingData()
    } else {
      feedbackMessage.value = billingStore.error || t('b2bMembership.cancelSubError')
      toast.error(feedbackMessage.value)
    }
  } finally {
    isCancelling.value = false
  }
}
</script>

<style scoped>
</style>

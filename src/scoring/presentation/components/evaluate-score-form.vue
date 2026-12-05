<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Message from 'primevue/message'
import Select from 'primevue/select'
import { EvaluateScoreCommand } from '../../domain/evaluate-score.command'
import { useScoringStore } from '../../application/scoring.store'
import { useProfilesStore } from '@/profiles/application/profiles.store'
import { useIamStore } from '@/iam/application/iam.store'
import { useFinancingStore } from '@/financing/application/financing.store'

const { t } = useI18n()
const scoringStore = useScoringStore()
const profilesStore = useProfilesStore()
const iamStore = useIamStore()
const financingStore = useFinancingStore()

const selectedSimulationId = ref<string>('')

onMounted(async () => {
  const userId = iamStore.currentUser?.id || localStorage.getItem('user_id')
  const promises: Promise<any>[] = [financingStore.fetchSimulations()]
  if (userId && !profilesStore.currentProfile) {
    promises.push(profilesStore.fetchProfileByUserId(userId))
  }
  await Promise.all(promises)

  if (financingStore.simulations.length > 0 && !selectedSimulationId.value) {
    selectedSimulationId.value = financingStore.simulations[0]?.id || ''
  }
})

const hasActiveProfile = computed(() => !!profilesStore.currentProfile?.id)
const hasSimulations = computed(() => financingStore.simulations.length > 0)
const canEvaluate = computed(() => hasActiveProfile.value && hasSimulations.value && !!selectedSimulationId.value)

const handleEvaluate = async () => {
  scoringStore.error = null
  const profile = profilesStore.currentProfile
  const simId = selectedSimulationId.value || financingStore.simulations[0]?.id || ''
  const activeSim = financingStore.simulations.find(s => s.id === simId)

  if (!profile?.id || !activeSim?.id) {
    scoringStore.error = t('scoring.missingDataError')
    return
  }

  const income = Number(profile.monthlyIncomeAmount) || 0
  if (income <= 0) {
    scoringStore.error = t('scoring.missingIncomeError')
    return
  }

  const installment = Number(activeSim.monthlyPaymentAmount) || 0
  const currency = profile.currency || activeSim.currency || 'PEN'

  const command = new EvaluateScoreCommand(
    profile.id,
    activeSim.id,
    income,
    installment,
    currency
  )
  await scoringStore.evaluateCreditScore(command)
}
</script>

<template>
  <div class="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 space-y-6">
    <!-- Header -->
    <div class="flex items-center gap-3 border-b border-gray-100 pb-4 dark:border-gray-800">
      <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400">
        <i class="pi pi-bolt text-lg"></i>
      </div>
      <div>
        <h3 class="text-base font-bold text-gray-900 dark:text-white">
          {{ t('scoring.formTitle') }}
        </h3>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          {{ t('scoring.formSubtitle') }}
        </p>
      </div>
    </div>

    <!-- Error Alert -->
    <Message v-if="scoringStore.error" severity="error" class="!rounded-xl !text-xs">
      {{ scoringStore.error }}
    </Message>

    <!-- Simulation Selector Card -->
    <div class="rounded-2xl bg-gray-50 dark:bg-gray-800/50 p-4 border border-gray-100 dark:border-gray-700 space-y-3">
      <label class="block text-xs font-bold text-gray-700 dark:text-gray-300">
        {{ t('scoring.simulationSelectLabel') }}
      </label>
      <div v-if="hasSimulations">
        <Select
          v-model="selectedSimulationId"
          :options="financingStore.simulations"
          optionLabel="title"
          optionValue="id"
          :placeholder="t('scoring.simulationSelectPlaceholder')"
          class="w-full text-xs"
        />
      </div>
      <div v-else class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p class="text-xs text-gray-500 dark:text-gray-400">
          {{ t('scoring.noSimulationsNotice') }}
        </p>
        <router-link
          to="/simulations/new"
          class="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity shrink-0"
        >
          <i class="pi pi-plus text-[10px]"></i>
          <span>{{ t('scoring.createSimulationBtn') }}</span>
        </router-link>
      </div>
    </div>

    <!-- Active Profile Overview Card -->
    <div v-if="hasActiveProfile && profilesStore.currentProfile" class="rounded-2xl bg-gray-50 dark:bg-gray-800/50 p-4 border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <span class="text-xs text-purple-600 dark:text-purple-400 font-bold uppercase tracking-wider block mb-0.5">
          {{ t('scoring.activeProfileLabel') }}
        </span>
        <h4 class="text-sm font-extrabold text-gray-900 dark:text-white">
          {{ profilesStore.currentProfile.firstName }} {{ profilesStore.currentProfile.lastName }}
        </h4>
        <p class="text-xs text-gray-500 font-mono">
          DNI: {{ profilesStore.currentProfile.dni }} | {{ t('profiles.monthlyIncome') }}: {{ profilesStore.currentProfile.currency }} {{ profilesStore.currentProfile.monthlyIncomeAmount }}
        </p>
      </div>

      <Button
        :label="t('scoring.evaluateBtn')"
        icon="pi pi-bolt"
        :loading="scoringStore.isLoading"
        :disabled="!canEvaluate"
        severity="help"
        class="w-full sm:w-auto px-6 !rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold shadow-md shadow-purple-600/20"
        @click="handleEvaluate"
      />
    </div>

    <!-- Missing Profile Redirect Notice (No manual UUID input) -->
    <div v-else class="rounded-2xl bg-amber-50 dark:bg-amber-950/40 p-4 border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <p class="text-xs text-amber-800 dark:text-amber-300">
        {{ t('scoring.noProfileNotice') }}
      </p>
      <router-link
        to="/user"
        class="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors shrink-0"
      >
        <i class="pi pi-user-edit text-xs"></i>
        <span>{{ t('scoring.goToProfileBtn') }}</span>
      </router-link>
    </div>
  </div>
</template>

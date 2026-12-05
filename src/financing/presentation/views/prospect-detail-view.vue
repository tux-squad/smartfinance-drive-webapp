<template>
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
    <!-- Back Link & Header matching Mockup Screenshot 3 -->
    <div class="space-y-4">
      <router-link
        to="/dealer/prospects"
        class="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-blue-600 transition-colors"
      >
        <i class="pi pi-arrow-left text-xs"></i>
        <span>{{ t('prospectDetail.backBtn') }}</span>
      </router-link>

      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-6">
        <div class="flex items-center gap-3">
          <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-950">
            {{ t('prospectDetail.title') }}: {{ prospectName }}
          </h1>
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
            {{ prospectStatus }}
          </span>
        </div>
      </div>
    </div>

    <!-- Feedback Banner -->
    <div
      v-if="actionSuccessMessage"
      class="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-xs text-emerald-800 flex items-center justify-between"
    >
      <div class="flex items-center gap-2">
        <i class="pi pi-check-circle text-emerald-600"></i>
        <span>{{ actionSuccessMessage }}</span>
      </div>
      <button type="button" @click="actionSuccessMessage = null" class="text-emerald-500 hover:text-emerald-800">
        <i class="pi pi-times text-xs"></i>
      </button>
    </div>

    <!-- 2 Columns Grid matching Mockup Screenshot 3 -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Left Column (approx 6 cols) -->
      <div class="lg:col-span-6 space-y-6">
        <!-- Card 1: Vehículo de Interés -->
        <div class="bg-white rounded-3xl border border-gray-200 p-6 sm:p-7 shadow-xs space-y-5">
          <div class="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 class="text-sm font-bold text-gray-900">{{ t('prospectDetail.vehicleCardTitle') }}</h2>
            <span class="text-xs text-blue-600 font-semibold cursor-pointer hover:underline" @click="goToVehicleDetail">
              {{ t('prospectDetail.viewVehicleSpecs') }}
            </span>
          </div>

          <div class="flex flex-col sm:flex-row gap-5 items-start">
            <div class="w-full sm:w-44 h-32 rounded-2xl bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
              <img
                v-if="vehicle?.imagePath"
                :src="vehicle.imagePath"
                :alt="vehicle.displayName"
                class="w-full h-full object-cover"
              />
              <i v-else class="pi pi-car text-gray-400 text-3xl"></i>
            </div>

            <div class="space-y-1.5 flex-1">
              <div class="text-lg font-extrabold text-gray-950">
                {{ vehicle?.brand || 'Toyota' }} {{ vehicle?.model || 'Corolla Cross' }}
              </div>
              <div class="text-xs text-gray-400 font-medium">
                {{ t('publishVehicle.yearLabel') }} {{ vehicle?.manufactureYear || 2023 }} • {{ vehicle?.condition === 'NEW' ? t('dealerInventory.conditionNew') : t('dealerInventory.conditionUsed') }}
              </div>
              <div class="text-xl font-extrabold text-primary pt-1">
                ${{ (vehicle?.priceAmount || 26900).toLocaleString() }} USD
              </div>
            </div>
          </div>

          <!-- Specifications Grid matching Mockup -->
          <div class="grid grid-cols-2 gap-3 pt-2">
            <div class="p-3 bg-gray-50/70 rounded-2xl border border-gray-100">
              <span class="block text-[11px] text-gray-400 font-medium">{{ t('vehicleDetail.transmission') }}</span>
              <span class="text-xs font-bold text-gray-800">Automática CVT</span>
            </div>
            <div class="p-3 bg-gray-50/70 rounded-2xl border border-gray-100">
              <span class="block text-[11px] text-gray-400 font-medium">{{ t('vehicleCompare.attrFuel') }}</span>
              <span class="text-xs font-bold text-gray-800">2.0L Híbrido</span>
            </div>
            <div class="p-3 bg-gray-50/70 rounded-2xl border border-gray-100">
              <span class="block text-[11px] text-gray-400 font-medium">Tracción</span>
              <span class="text-xs font-bold text-gray-800">4x2 Delantera</span>
            </div>
            <div class="p-3 bg-gray-50/70 rounded-2xl border border-gray-100">
              <span class="block text-[11px] text-gray-400 font-medium">{{ t('vehicleDetail.mileage') }}</span>
              <span class="text-xs font-bold text-gray-800">0 km ({{ t('dealerInventory.conditionNew') }})</span>
            </div>
          </div>
        </div>

        <!-- Card 2: Perfil Financiero matching Mockup -->
        <div class="bg-white rounded-3xl border border-gray-200 p-6 sm:p-7 shadow-xs space-y-5">
          <div class="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 class="text-sm font-bold text-gray-900">{{ t('prospectDetail.applicantCardTitle') }}</h2>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
              {{ t('profiles.activeBenchmarksTitle') }}
            </span>
          </div>

          <div class="space-y-3.5 divide-y divide-gray-100 text-xs">
            <div class="flex items-center justify-between pt-1">
              <span class="text-gray-500">{{ t('prospectDetail.monthlyIncomeLabel') }}</span>
              <span class="font-extrabold text-gray-900">${{ (financialData.monthlyIncome).toLocaleString() }} USD</span>
            </div>
            <div class="flex items-center justify-between pt-3">
              <span class="text-gray-500">Antigüedad Laboral</span>
              <span class="font-semibold text-gray-800">{{ financialData.tenure }}</span>
            </div>
            <div class="flex items-center justify-between pt-3">
              <span class="text-gray-500">Banco Principal</span>
              <span class="font-semibold text-gray-800">{{ financialData.bankName }}</span>
            </div>
            <div class="flex items-center justify-between pt-3">
              <span class="text-gray-500">{{ t('prospectDetail.creditScoreLabel') }}</span>
              <div class="flex items-center gap-1.5">
                <span class="font-extrabold text-emerald-600">{{ financialData.creditScore }}</span>
                <span class="text-[11px] text-gray-400">({{ financialData.scoreCategory }})</span>
              </div>
            </div>
            <div class="flex items-center justify-between pt-3">
              <span class="text-gray-500">{{ t('prospectDetail.downPaymentLabel') }}</span>
              <span class="font-bold text-primary">{{ financialData.downPaymentPercent }}% (${{ financialData.downPaymentAmount.toLocaleString() }} USD)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Bitácora de Seguimiento matching Mockup (approx 6 cols) -->
      <div class="lg:col-span-6 space-y-6">
        <div class="bg-white rounded-3xl border border-gray-200 p-6 sm:p-7 shadow-xs space-y-6">
          <div class="border-b border-gray-100 pb-3">
            <h2 class="text-sm font-bold text-gray-900">Bitácora de Seguimiento</h2>
          </div>

          <!-- Timeline entries matching Mockup Screenshot 3 -->
          <div class="space-y-4">
            <div
              v-for="(log, idx) in activityLogs"
              :key="idx"
              class="relative pl-6 border-l-2 border-blue-100 space-y-1 pb-1"
            >
              <div class="absolute -left-1.5 top-0.5 w-3 h-3 rounded-full bg-blue-600 border-2 border-white"></div>
              <div class="text-[11px] font-bold text-gray-400">{{ log.time }}</div>
              <div class="text-xs text-gray-700 leading-relaxed">{{ log.content }}</div>
            </div>
          </div>

          <!-- Add Seller Notes Textarea matching Mockup -->
          <div class="space-y-2 pt-2">
            <label class="block text-xs font-bold text-gray-700">Añadir notas del vendedor</label>
            <textarea
              v-model="newNote"
              rows="3"
              placeholder="Escribe observaciones de la llamada o acuerdos con el cliente..."
              class="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all shadow-2xs resize-none"
            ></textarea>
            <div class="flex justify-end">
              <button
                type="button"
                @click="handleAddNote"
                :disabled="!newNote.trim()"
                class="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 disabled:opacity-40 text-white font-bold text-xs transition-colors"
              >
                Agregar Nota
              </button>
            </div>
          </div>

          <!-- Action Buttons matching Mockup Screenshot 3 -->
          <div class="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              @click="handleScheduleTestDrive"
              class="w-full sm:w-auto flex-1 py-3 px-6 rounded-xl bg-primary hover:bg-primary-emphasis text-white font-semibold text-xs shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <i class="pi pi-calendar-plus text-xs"></i>
              <span>{{ t('prospectDetail.testDriveBtn') }}</span>
            </button>

            <button
              type="button"
              @click="handleMarkAsLost"
              class="w-full sm:w-auto py-3 px-5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Marcar como Perdido
            </button>
          </div>

          <!-- Test Drives Management Section (11.9, 11.10, 11.11) -->
          <div class="pt-4 border-t border-gray-100 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                <i class="pi pi-car text-emerald-600"></i>
                Pruebas de Manejo Agendadas
              </span>
              <span class="text-[11px] text-gray-400 font-medium">{{ crmStore.testDrives.length }} registradas</span>
            </div>

            <div v-if="crmStore.testDrives.length > 0" class="space-y-2">
              <div
                v-for="drive in crmStore.testDrives"
                :key="drive.id"
                class="p-3 bg-gray-50 border border-gray-100 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div class="font-bold text-gray-900">{{ drive.notes || 'Test Drive programado' }}</div>
                  <div class="text-[11px] text-gray-500 font-mono">{{ drive.scheduledDateTime ? new Date(drive.scheduledDateTime).toLocaleString('es-PE') : '-' }}</div>
                  <span
                    :class="[
                      'inline-block px-2 py-0.5 rounded-full text-[10px] font-bold mt-1',
                      drive.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                      drive.status === 'CANCELLED' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                    ]"
                  >
                    {{ drive.status || 'SCHEDULED' }}
                  </span>
                </div>

                <div class="flex items-center gap-1.5 self-end sm:self-auto">
                  <button
                    v-if="drive.status !== 'COMPLETED' && drive.status !== 'CANCELLED'"
                    type="button"
                    @click="handleCompleteTestDrive(drive.id)"
                    class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px]"
                  >
                    Completar
                  </button>
                  <button
                    v-if="drive.status !== 'CANCELLED'"
                    type="button"
                    @click="handleCancelTestDrive(drive.id)"
                    class="px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-semibold text-[11px]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    @click="handleViewTestDriveDetail(drive.id)"
                    class="px-2.5 py-1 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 text-[11px]"
                    title="Consultar detalles por ID"
                  >
                    <i class="pi pi-info-circle text-[11px]"></i>
                  </button>
                </div>
              </div>
            </div>
            <div v-else class="text-[11px] text-gray-400 italic">
              No hay citas activas de prueba de manejo para este registro.
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useCatalogStore } from '@/catalog/application/catalog.store'
import { useFinancingStore } from '@/financing/application/financing.store'
import { useCrmStore } from '@/financing/application/crm.store'

const { t } = useI18n()

const route = useRoute()
const router = useRouter()
const catalogStore = useCatalogStore()
const financingStore = useFinancingStore()
const crmStore = useCrmStore()

const prospectName = ref('')
const prospectStatus = ref('')
const actionSuccessMessage = ref<string | null>(null)
const newNote = ref('')

const financialData = reactive({
  monthlyIncome: 0,
  tenure: '-',
  bankName: '-',
  creditScore: 0,
  scoreCategory: '-',
  downPaymentPercent: 0,
  downPaymentAmount: 0
})

const activityLogs = computed(() => {
  if (crmStore.timelineNotes.length > 0) {
    return crmStore.timelineNotes.map(n => ({
      time: new Date(n.createdAt).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
      content: n.content
    }))
  }
  return []
})

onMounted(async () => {
  const paramId = String(route.params.id || '')
  await Promise.all([
    catalogStore.fetchVehicles(),
    financingStore.fetchSimulations(),
    crmStore.fetchMyTestDrives(),
    paramId ? crmStore.fetchProspectById(paramId) : Promise.resolve(),
    paramId ? crmStore.fetchProspectTimeline(paramId) : Promise.resolve()
  ])

  if (crmStore.currentProspect) {
    prospectName.value = crmStore.currentProspect.fullName || 'Prospecto'
    prospectStatus.value = crmStore.currentProspect.statusLabel || 'En seguimiento'
    financialData.monthlyIncome = crmStore.currentProspect.estimatedMonthlyIncome ?? crmStore.currentProspect.monthlyIncome ?? 0
    financialData.downPaymentAmount = crmStore.currentProspect.downPayment || 0
    financialData.bankName = crmStore.currentProspect.preferredFinancialEntityName || '-'
    financialData.scoreCategory = crmStore.currentProspect.creditRiskTier || '-'
    return
  }

  // If a simulation ID was passed as route param
  if (paramId) {
    const simulation = financingStore.simulations.find(s => s.id === paramId)
    if (simulation) {
      prospectName.value = `Prospecto #${paramId.substring(0, 8)}`
      financialData.downPaymentAmount = simulation.downPaymentAmount
      financialData.monthlyIncome = Math.round(simulation.monthlyPaymentAmount * 3.5)
    }
  }
})

const vehicle = computed(() => {
  if (crmStore.currentProspect?.interestedVehicleId) {
    return catalogStore.vehicles.find(v => v.id === crmStore.currentProspect?.interestedVehicleId) || null
  }
  return catalogStore.vehicles[0] || null
})

const goToVehicleDetail = () => {
  if (vehicle.value?.id) {
    router.push(`/vehicles/${vehicle.value.id}`)
  }
}

const handleAddNote = async () => {
  const noteContent = newNote.value.trim()
  const paramId = String(route.params.id || '')
  if (!noteContent || !paramId) return

  await crmStore.addProspectNote(paramId, noteContent)

  newNote.value = ''
  actionSuccessMessage.value = 'Nota guardada exitosamente en la bitácora del prospecto.'
}

const handleScheduleTestDrive = async () => {
  const paramId = String(route.params.id || '')
  if (!paramId || !vehicle.value?.id) return
  const targetDate = new Date(Date.now() + 86400000 * 2).toISOString()

  await crmStore.scheduleTestDrive({
    vehicleId: vehicle.value.id,
    dealershipId: vehicle.value.financialEntityId || '',
    scheduledDateTime: targetDate,
    notes: `Prueba de manejo para ${prospectName.value}`
  })

  actionSuccessMessage.value = '¡Test Drive agendado exitosamente! Se notificó al cliente por correo y SMS.'
}

const handleCompleteTestDrive = async (id: string) => {
  const ok = await crmStore.updateTestDriveStatus(id, 'COMPLETED')
  if (ok) {
    actionSuccessMessage.value = 'Prueba de manejo marcada como completada con éxito.'
  }
}

const handleCancelTestDrive = async (id: string) => {
  const ok = await crmStore.cancelTestDrive(id)
  if (ok) {
    actionSuccessMessage.value = 'Prueba de manejo cancelada correctamente.'
  }
}

const handleViewTestDriveDetail = async (id: string) => {
  const detail = await crmStore.fetchTestDriveById(id)
  if (detail) {
    actionSuccessMessage.value = `Detalles de prueba #${detail.id.substring(0, 8)}: Estado ${detail.status}, fecha ${detail.scheduledDateTime ? new Date(detail.scheduledDateTime).toLocaleString('es-PE') : '-'}`
  }
}

const handleMarkAsLost = async () => {
  const paramId = String(route.params.id || '')
  if (paramId) {
    await crmStore.updateProspectStatus(paramId, 'LOST')
  }
  prospectStatus.value = 'Perdido'
  actionSuccessMessage.value = 'El prospecto fue archivado como perdido.'
}
</script>

<style scoped>
</style>

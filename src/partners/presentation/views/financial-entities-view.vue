<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import Skeleton from 'primevue/skeleton'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import { usePartnersStore } from '../../application/partners.store'
import { useIamStore } from '../../../iam/application/iam.store'
import type { FinancialEntity } from '../../domain/financial-entity.entity'
import SunatRucSearch from '../components/sunat-ruc-search.vue'
import FinancialEntityCard from '../components/financial-entity-card.vue'
import RateBenchmarksDialog from '../components/rate-benchmarks-dialog.vue'

const { t } = useI18n()
const partnersStore = usePartnersStore()
const iamStore = useIamStore()

const showBenchmarksModal = ref<boolean>(false)
const selectedEntity = ref<FinancialEntity | null>(null)
const feedbackMessage = ref<string | null>(null)

// 4.1 Create Entity state
const isCreateOpen = ref(false)
const isCreating = ref(false)
const createForm = reactive({
  name: '',
  ruc: '',
  logoUrl: '',
  bannerUrl: ''
})

// 4.3 Update Entity state
const isEditOpen = ref(false)
const isUpdating = ref(false)
const entityToEdit = ref<FinancialEntity | null>(null)
const editForm = reactive({
  name: '',
  ruc: '',
  logoUrl: '',
  bannerUrl: ''
})

// 6.4 Delete Entity state
const isDeleteOpen = ref(false)
const isDeleting = ref(false)
const entityToDelete = ref<FinancialEntity | null>(null)

const isBankUser = computed(() => {
  return iamStore.roles.includes('ROLE_FINANCIAL_INSTITUTION') || iamStore.roles.includes('ROLE_ADMIN')
})

const isAdmin = computed(() => iamStore.roles.includes('ROLE_ADMIN'))

onMounted(async () => {
  partnersStore.fetchFinancialEntities()
  if (isBankUser.value) {
    await partnersStore.fetchMyFinancialEntity()
  }
})

const logoFileInput = ref<HTMLInputElement | null>(null)
const bannerFileInput = ref<HTMLInputElement | null>(null)
const isUploadingLogo = ref(false)
const isUploadingBanner = ref(false)

const triggerLogoUpload = () => {
  logoFileInput.value?.click()
}

const triggerBannerUpload = () => {
  bannerFileInput.value?.click()
}

const onLogoSelected = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  isUploadingLogo.value = true
  try {
    const updated = await partnersStore.uploadMyFinancialEntityLogo(file)
    if (updated) {
      feedbackMessage.value = 'Logo corporativo de la entidad financiera actualizado con éxito en Cloudinary.'
    }
  } finally {
    isUploadingLogo.value = false
    if (target) target.value = ''
  }
}

const onBannerSelected = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  isUploadingBanner.value = true
  try {
    const updated = await partnersStore.uploadMyFinancialEntityBanner(file)
    if (updated) {
      feedbackMessage.value = 'Banner promocional de la entidad financiera actualizado con éxito en Cloudinary.'
    }
  } finally {
    isUploadingBanner.value = false
    if (target) target.value = ''
  }
}

const handleOpenBenchmarks = async (entity: FinancialEntity) => {
  await partnersStore.fetchFinancialEntityById(entity.id)
  selectedEntity.value = partnersStore.selectedEntity || entity
  showBenchmarksModal.value = true
}

const handleManageMyEntity = async () => {
  if (partnersStore.myFinancialEntity) {
    await partnersStore.fetchFinancialEntityById(partnersStore.myFinancialEntity.id)
    selectedEntity.value = partnersStore.selectedEntity || partnersStore.myFinancialEntity
    showBenchmarksModal.value = true
  }
}

// Create handlers
const openCreateModal = () => {
  createForm.name = ''
  createForm.ruc = ''
  createForm.logoUrl = ''
  createForm.bannerUrl = ''
  isCreateOpen.value = true
}

const handleCreateEntity = async () => {
  isCreating.value = true
  try {
    const created = await partnersStore.createFinancialEntity({
      name: createForm.name,
      ruc: createForm.ruc,
      logoUrl: createForm.logoUrl || undefined,
      bannerUrl: createForm.bannerUrl || undefined
    })
    if (created) {
      feedbackMessage.value = `Entidad financiera "${created.name}" creada exitosamente.`
      isCreateOpen.value = false
      await partnersStore.fetchFinancialEntities()
    } else {
      feedbackMessage.value = partnersStore.error || 'Error al registrar la entidad financiera.'
    }
  } finally {
    isCreating.value = false
  }
}

// Edit handlers
const handleEditEntity = (entity: FinancialEntity) => {
  entityToEdit.value = entity
  editForm.name = entity.name
  editForm.ruc = entity.ruc || ''
  editForm.logoUrl = entity.logoUrl || ''
  editForm.bannerUrl = entity.bannerUrl || ''
  isEditOpen.value = true
}

const handleSaveEditEntity = async () => {
  if (!entityToEdit.value) return
  isUpdating.value = true
  try {
    const updated = await partnersStore.updateFinancialEntity(entityToEdit.value.id, {
      name: editForm.name,
      ruc: isAdmin.value ? editForm.ruc : (entityToEdit.value.ruc || editForm.ruc),
      logoUrl: entityToEdit.value.logoUrl || undefined,
      bannerUrl: entityToEdit.value.bannerUrl || undefined
    })
    if (updated) {
      feedbackMessage.value = `Entidad financiera "${updated.name}" actualizada con éxito.`
      isEditOpen.value = false
      await partnersStore.fetchFinancialEntities()
    } else {
      feedbackMessage.value = partnersStore.error || 'Error al actualizar la entidad financiera.'
    }
  } finally {
    isUpdating.value = false
  }
}

// Delete handlers
const handleDeleteEntity = (entity: FinancialEntity) => {
  entityToDelete.value = entity
  isDeleteOpen.value = true
}

const handleConfirmDeleteEntity = async () => {
  if (!entityToDelete.value) return
  isDeleting.value = true
  try {
    const success = await partnersStore.deleteFinancialEntity(entityToDelete.value.id)
    if (success) {
      feedbackMessage.value = `Entidad "${entityToDelete.value.name}" eliminada del sistema.`
      isDeleteOpen.value = false
      await partnersStore.fetchFinancialEntities()
    } else {
      feedbackMessage.value = partnersStore.error || 'Error al eliminar la entidad financiera.'
    }
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
    <!-- Header Banner -->
    <div class="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
      <div class="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl pointer-events-none"></div>
      <div class="relative z-10 max-w-2xl">
        <div class="inline-flex items-center gap-2 rounded-full bg-blue-500/20 px-3.5 py-1 text-xs font-semibold text-blue-300 backdrop-blur-md mb-3 border border-blue-500/30">
          <i class="pi pi-building-columns"></i>
          {{ t('partners.headerBadge') }}
        </div>
        <h1 class="text-3xl font-black tracking-tight sm:text-4xl text-white">
          {{ t('partners.headerTitle') }}
        </h1>
        <p class="mt-2 text-sm text-blue-100/80 leading-relaxed">
          {{ t('partners.headerSubtitle') }}
        </p>
      </div>
    </div>

    <!-- Feedback Notification -->
    <div
      v-if="feedbackMessage"
      class="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-4 rounded-2xl text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between"
    >
      <div class="flex items-center gap-2">
        <i class="pi pi-check-circle text-emerald-600 dark:text-emerald-400 text-sm"></i>
        <span>{{ feedbackMessage }}</span>
      </div>
      <button type="button" @click="feedbackMessage = null" class="text-emerald-500 hover:text-emerald-800">
        <i class="pi pi-times text-xs"></i>
      </button>
    </div>

    <!-- Institutional Bank Section (For ROLE_FINANCIAL_INSTITUTION) -->
    <div
      v-if="isBankUser && partnersStore.myFinancialEntity"
      class="rounded-3xl border border-blue-500/30 bg-white/95 dark:bg-slate-900/90 p-6 sm:p-8 shadow-xl backdrop-blur-md relative overflow-hidden space-y-4"
    >
      <div class="flex flex-wrap items-center justify-between gap-6">
        <div class="flex items-center gap-4">
          <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/50 overflow-hidden shadow-inner">
            <img
              v-if="partnersStore.myFinancialEntity.logoUrl"
              :src="partnersStore.myFinancialEntity.logoUrl"
              :alt="partnersStore.myFinancialEntity.name"
              class="h-full w-full object-contain p-1.5"
            />
            <i v-else class="pi pi-building-columns text-3xl text-blue-600 dark:text-blue-400"></i>
          </div>
          <div>
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/40 mb-1">
              <i class="pi pi-verified"></i> Mi Entidad Financiera Asociada
            </div>
            <h2 class="text-xl font-black text-slate-900 dark:text-white">
              {{ partnersStore.myFinancialEntity.name }}
            </h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              RUC: <span class="font-mono font-bold text-slate-700 dark:text-slate-300">{{ partnersStore.myFinancialEntity.ruc || 'No registrado' }}</span> •
              <span class="text-emerald-600 dark:text-emerald-400 font-semibold">{{ partnersStore.myFinancialEntity.rateBenchmarks.length }} tasas publicadas</span>
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <input type="file" ref="logoFileInput" class="hidden" accept="image/*" @change="onLogoSelected" />
          <input type="file" ref="bannerFileInput" class="hidden" accept="image/*" @change="onBannerSelected" />
          <Button
            label="Subir Logo"
            icon="pi pi-image"
            severity="secondary"
            outlined
            class="!rounded-xl !text-xs font-bold"
            :loading="isUploadingLogo"
            @click="triggerLogoUpload"
          />
          <Button
            label="Subir Banner"
            icon="pi pi-images"
            severity="secondary"
            outlined
            class="!rounded-xl !text-xs font-bold"
            :loading="isUploadingBanner"
            @click="triggerBannerUpload"
          />
          <Button
            label="Gestionar Tasas y Multimedia"
            icon="pi pi-cog"
            class="!rounded-xl !text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20 active:scale-[0.98] transition-all"
            @click="handleManageMyEntity"
          />
        </div>
      </div>
    </div>

    <!-- Widget 1: SUNAT RUC Verification (Admin only) -->
    <SunatRucSearch v-if="isAdmin" />

    <!-- Widget 2: Financial Institutions Directory -->
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 class="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <i class="pi pi-building text-emerald-600 dark:text-emerald-400"></i>
            {{ t('partners.directoryTitle') }}
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {{ t('partners.directorySubtitle') }}
          </p>
        </div>

        <!-- 4.1 Create Financial Entity Action Button (Admin only) -->
        <div v-if="isAdmin">
          <Button
            label="+ Registrar Entidad"
            icon="pi pi-plus"
            class="!rounded-xl !text-xs font-semibold"
            @click="openCreateModal"
          />
        </div>
      </div>

      <!-- Loading State (Entities Grid Skeleton) -->
      <div v-if="partnersStore.isLoading" aria-busy="true" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="n in 6"
          :key="n"
          class="rounded-2xl border border-surface-200 dark:border-surface-800 bg-surface-0 dark:bg-surface-900 p-6 space-y-4"
        >
          <div class="flex items-center gap-3">
            <Skeleton width="3.5rem" height="3.5rem" borderRadius="12px" />
            <div class="space-y-2 flex-1">
              <Skeleton width="65%" height="1.1rem" />
              <Skeleton width="45%" height="0.875rem" />
            </div>
          </div>
          <Skeleton width="100%" height="3rem" borderRadius="10px" />
          <Skeleton width="100%" height="2.25rem" borderRadius="10px" />
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="!partnersStore.hasEntities"
        class="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center"
      >
        <div class="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 mb-4">
          <i class="pi pi-building text-2xl"></i>
        </div>
        <h3 class="text-lg font-bold text-slate-900 dark:text-white">
          {{ t('partners.emptyTitle') }}
        </h3>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md">
          {{ t('partners.emptySubtitle') }}
        </p>
      </div>

      <!-- Financial Entities Grid -->
      <div v-else class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <FinancialEntityCard
          v-for="entity in partnersStore.financialEntities"
          :key="entity.id"
          :entity="entity"
          @open-benchmarks="handleOpenBenchmarks"
          @edit-entity="handleEditEntity"
          @delete-entity="handleDeleteEntity"
        />
      </div>
    </div>

    <!-- Rate Benchmarks Modal -->
    <RateBenchmarksDialog
      v-model:visible="showBenchmarksModal"
      :entity="selectedEntity"
    />

    <!-- Modal Registrar Entidad Financiera -->
    <Dialog
      v-model:visible="isCreateOpen"
      modal
      header="Registrar Entidad Financiera"
      :style="{ width: '500px', maxWidth: '95vw' }"
      :dismissableMask="true"
      class="!rounded-3xl"
    >
      <form @submit.prevent="handleCreateEntity" class="space-y-4 pt-2">
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Nombre Comercial de la Entidad</label>
          <InputText v-model="createForm.name" class="w-full !rounded-xl !text-xs" placeholder="Ej. BBVA Perú / Interbank" required />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Número de RUC (11 dígitos)</label>
          <InputText v-model="createForm.ruc" class="w-full !rounded-xl !text-xs font-mono" placeholder="20100047218" maxlength="11" required />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">URL del Logotipo (Opcional)</label>
          <InputText v-model="createForm.logoUrl" class="w-full !rounded-xl !text-xs" placeholder="https://..." />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">URL del Banner Promocional (Opcional)</label>
          <InputText v-model="createForm.bannerUrl" class="w-full !rounded-xl !text-xs" placeholder="https://..." />
        </div>

        <div class="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button label="Cancelar" text severity="secondary" @click="isCreateOpen = false" class="!rounded-xl !text-xs" />
          <Button
            type="submit"
            label="Registrar Entidad"
            icon="pi pi-check"
            :loading="isCreating"
            class="!rounded-xl !text-xs font-semibold"
          />
        </div>
      </form>
    </Dialog>

    <!-- Modal Editar Entidad Financiera -->
    <Dialog
      v-model:visible="isEditOpen"
      modal
      header="Editar Entidad Financiera"
      :style="{ width: '500px', maxWidth: '95vw' }"
      :dismissableMask="true"
      class="!rounded-3xl"
    >
      <form @submit.prevent="handleSaveEditEntity" class="space-y-4 pt-2">
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Nombre Comercial de la Entidad</label>
          <InputText v-model="editForm.name" class="w-full !rounded-xl !text-xs" required />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Número de RUC</label>
          <InputText
            v-model="editForm.ruc"
            :disabled="!isAdmin"
            class="w-full !rounded-xl !text-xs font-mono"
            maxlength="11"
            required
          />
          <p v-if="!isAdmin" class="text-[11px] text-slate-400 mt-1">
            RUC verificado ante SUNAT (solo lectura).
          </p>
        </div>

        <div
          v-if="entityToEdit?.logoUrl || entityToEdit?.bannerUrl"
          class="rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 flex items-center gap-3"
        >
          <img
            v-if="entityToEdit?.logoUrl"
            :src="entityToEdit.logoUrl"
            :alt="entityToEdit.name"
            class="w-10 h-10 rounded-xl object-contain bg-white border border-slate-200 p-1 shrink-0"
          />
          <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Para cambiar el logotipo o banner promocional utiliza los botones <strong>Subir Logo</strong> y <strong>Subir Banner</strong> de tu panel principal.
          </p>
        </div>

        <div class="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button label="Cancelar" text severity="secondary" @click="isEditOpen = false" class="!rounded-xl !text-xs" />
          <Button
            type="submit"
            label="Guardar Cambios"
            icon="pi pi-check"
            :loading="isUpdating"
            class="!rounded-xl !text-xs font-semibold"
          />
        </div>
      </form>
    </Dialog>

    <!-- Modal Confirmar Eliminación -->
    <Dialog
      v-model:visible="isDeleteOpen"
      modal
      header="Confirmar Eliminación de Entidad"
      :style="{ width: '420px', maxWidth: '95vw' }"
      :dismissableMask="true"
      class="!rounded-3xl"
    >
      <div class="space-y-4 pt-2">
        <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          ¿Estás seguro de que deseas eliminar permanentemente a
          <strong class="text-slate-900 dark:text-white">{{ entityToDelete?.name }}</strong> del directorio de entidades financieras asociadas?
        </p>
        <div class="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button label="Cancelar" text severity="secondary" @click="isDeleteOpen = false" class="!rounded-xl !text-xs" />
          <Button
            label="Eliminar Definitivamente"
            icon="pi pi-trash"
            severity="danger"
            :loading="isDeleting"
            @click="handleConfirmDeleteEntity"
            class="!rounded-xl !text-xs font-bold"
          />
        </div>
      </div>
    </Dialog>
  </div>
</template>


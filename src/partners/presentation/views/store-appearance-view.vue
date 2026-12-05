<template>
  <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
    <!-- Header matching Mockup Screenshot 5 -->
    <div class="border-b border-gray-100 pb-6 space-y-1">
      <h1 class="text-3xl font-extrabold tracking-tight text-gray-950">
        {{ t('storeAppearance.title') }}
      </h1>
      <p class="text-sm text-gray-500">
        {{ t('storeAppearance.subtitle') }}
      </p>
    </div>

    <!-- Success Feedback Banner -->
    <div
      v-if="savedMessage"
      class="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-xs text-emerald-800 flex items-center justify-between shadow-2xs"
    >
      <div class="flex items-center gap-2">
        <i class="pi pi-check-circle text-emerald-600 text-sm"></i>
        <span class="font-medium">{{ savedMessage }}</span>
      </div>
      <button type="button" @click="savedMessage = null" class="text-emerald-500 hover:text-emerald-800">
        <i class="pi pi-times text-xs"></i>
      </button>
    </div>

    <!-- Error Feedback Banner -->
    <div
      v-if="errorMessage"
      class="bg-red-50 border border-red-200 p-4 rounded-2xl text-xs text-red-800 flex items-center justify-between shadow-2xs"
    >
      <div class="flex items-center gap-2">
        <i class="pi pi-exclamation-circle text-red-600 text-sm"></i>
        <span>{{ errorMessage }}</span>
      </div>
      <button type="button" @click="errorMessage = null" class="text-red-400 hover:text-red-700">
        <i class="pi pi-times text-xs"></i>
      </button>
    </div>

    <!-- 2-Columns Settings Container matching Mockup Screenshot 5 -->
    <form @submit.prevent="handleSaveAppearance" class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Left Column: Identidad Visual (approx 5 cols) -->
      <div class="lg:col-span-5 space-y-6">
        <div class="bg-white rounded-3xl border border-gray-200 p-6 sm:p-7 shadow-xs space-y-6">
          <div class="border-b border-gray-100 pb-3">
            <h2 class="text-sm font-bold text-gray-900">{{ t('storeAppearance.visualIdentityTitle') }}</h2>
            <p class="text-[11px] text-gray-400 mt-0.5">{{ t('storeAppearance.visualIdentitySubtitle') }}</p>
          </div>

          <!-- Logo de la Concesionaria -->
          <div class="space-y-3">
            <label class="block text-xs font-bold text-gray-800">{{ t('storeAppearance.logoLabel') }}</label>
            <div class="flex items-center gap-4">
              <!-- Logo Box -->
              <div class="w-20 h-20 rounded-2xl bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center relative">
                <img
                  v-if="logoPreview"
                  :src="logoPreview"
                  alt="Logo"
                  class="w-full h-full object-contain p-2"
                />
                <i v-else class="pi pi-building text-2xl text-gray-400"></i>
              </div>

              <!-- Upload Button -->
              <div class="space-y-1.5 flex-1">
                <input
                  ref="logoInputRef"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  class="hidden"
                  @change="handleLogoChange"
                />
                <button
                  type="button"
                  @click="triggerLogoUpload"
                  class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-colors shadow-2xs"
                >
                  <i class="pi pi-upload text-xs text-blue-600"></i>
                  <span>{{ t('storeAppearance.uploadLogoBtn') }}</span>
                </button>
                <p class="text-[10px] text-gray-400 leading-tight">
                  {{ t('storeAppearance.logoHint') }}
                </p>
              </div>
            </div>
          </div>

          <!-- Banner de Portada (1200 x 400) -->
          <div class="space-y-3 pt-2 border-t border-gray-100">
            <div class="flex items-center justify-between">
              <label class="block text-xs font-bold text-gray-800">{{ t('storeAppearance.bannerLabel') }}</label>
              <span class="text-[10px] font-mono text-gray-400">1200 x 400 px</span>
            </div>

            <!-- Banner Box -->
            <div
              @click="triggerBannerUpload"
              class="w-full h-32 rounded-2xl border-2 border-dashed border-gray-300 hover:border-blue-500 bg-gray-50/60 hover:bg-blue-50/20 cursor-pointer transition-colors relative overflow-hidden flex flex-col items-center justify-center p-4 text-center"
            >
              <input
                ref="bannerInputRef"
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                class="hidden"
                @change="handleBannerChange"
              />

              <template v-if="bannerPreview">
                <img :src="bannerPreview" alt="Banner de Portada" class="absolute inset-0 w-full h-full object-cover" />
                <div class="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xs font-semibold">
                  {{ t('storeAppearance.changeBanner') }}
                </div>
              </template>

              <template v-else>
                <i class="pi pi-image text-gray-400 text-xl mb-1"></i>
                <span class="text-xs font-bold text-gray-800">{{ t('storeAppearance.uploadBanner') }}</span>
                <span class="text-[10px] text-gray-400 mt-0.5">{{ t('storeAppearance.bannerHint') }}</span>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Información del Establecimiento (approx 7 cols) -->
      <div class="lg:col-span-7 space-y-6">
        <div class="bg-white rounded-3xl border border-gray-200 p-6 sm:p-7 shadow-xs space-y-5">
          <div class="border-b border-gray-100 pb-3">
            <h2 class="text-sm font-bold text-gray-900">{{ t('storeAppearance.establishmentTitle') }}</h2>
            <p class="text-[11px] text-gray-400 mt-0.5">{{ t('storeAppearance.establishmentSubtitle') }}</p>
          </div>

          <div class="space-y-4">
            <!-- Nombre Público -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-gray-700">{{ t('storeAppearance.publicNameLabel') }}</label>
              <input
                v-model="storeData.name"
                type="text"
                required
                :placeholder="t('storeAppearance.publicNamePlaceholder')"
                class="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all shadow-2xs"
              />
            </div>

            <!-- Dirección Física -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-gray-700">{{ t('storeAppearance.addressLabel') }}</label>
              <input
                v-model="storeData.address"
                type="text"
                required
                :placeholder="t('storeAppearance.addressPlaceholder')"
                class="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all shadow-2xs"
              />
            </div>

            <!-- Horarios de Atención -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-gray-700">{{ t('storeAppearance.hoursLabel') }}</label>
              <input
                v-model="storeData.hours"
                type="text"
                required
                :placeholder="t('storeAppearance.hoursPlaceholder')"
                class="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all shadow-2xs"
              />
            </div>

            <!-- Descripción de la tienda -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-gray-700">{{ t('storeAppearance.descriptionLabel') }}</label>
              <textarea
                v-model="storeData.description"
                rows="4"
                required
                :placeholder="t('storeAppearance.descriptionPlaceholder')"
                class="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all shadow-2xs resize-none"
              ></textarea>
            </div>
          </div>

          <!-- Submit Button matching Mockup Screenshot 5 -->
          <div class="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              :disabled="isSaving"
              class="px-6 py-3 rounded-xl bg-primary hover:bg-primary-emphasis disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <i v-if="isSaving" class="pi pi-spin pi-spinner text-xs"></i>
              <span>{{ isSaving ? t('storeAppearance.savingBtn') : t('storeAppearance.saveBtn') }}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePartnersStore } from '@/partners/application/partners.store'
import { useIamStore } from '@/iam/application/iam.store'
import { useAppToast } from '@/shared/application/use-app-toast'

const { t } = useI18n()
const toast = useAppToast()
const partnersStore = usePartnersStore()
const iamStore = useIamStore()

const logoInputRef = ref<HTMLInputElement | null>(null)
const bannerInputRef = ref<HTMLInputElement | null>(null)

const logoFile = ref<File | null>(null)
const bannerFile = ref<File | null>(null)

const logoPreview = ref<string | null>(null)
const bannerPreview = ref<string | null>(null)

const isSaving = ref(false)
const savedMessage = ref<string | null>(null)
const errorMessage = ref<string | null>(null)

const storeData = reactive({
  name: '',
  address: '',
  phone: '',
  email: '',
  hours: '',
  description: ''
})

onMounted(async () => {
  const myDealership = await partnersStore.fetchMyDealership()
  if (myDealership) {
    storeData.name = myDealership.name || ''
    storeData.address = myDealership.address || ''
    storeData.phone = myDealership.phone || ''
    storeData.email = myDealership.email || ''
    storeData.hours = myDealership.hours || myDealership.operatingHours || ''
    storeData.description = myDealership.description || ''
    if (myDealership.logoUrl) logoPreview.value = myDealership.logoUrl
    if (myDealership.bannerUrl) bannerPreview.value = myDealership.bannerUrl
  } else {
    const savedName = localStorage.getItem('dealer_company_name') || localStorage.getItem('user_name') || ''
    storeData.name = (savedName && !savedName.includes('@')) ? savedName : 'AutoSur Motors SAC'
    storeData.address = 'Av. Javier Prado Este 4520, Surco, Lima'
    storeData.hours = 'Lunes a Sábado: 9:00 AM - 7:00 PM | Domingos: 10:00 AM - 2:00 PM'
    storeData.description = 'Concesionario oficial especializado en venta y financiamiento de vehículos nuevos y seminuevos garantizados.'
    storeData.phone = '+51 987 654 321'
    storeData.email = iamStore.currentUser?.username || localStorage.getItem('user_email') || 'contacto@concesionaria.pe'

    try {
      await partnersStore.updateMyDealership({
        name: storeData.name,
        address: storeData.address,
        hours: storeData.hours,
        operatingHours: storeData.hours,
        description: storeData.description,
        phone: storeData.phone,
        email: storeData.email
      })
    } catch {
      // Non-blocking auto-initialization
    }
  }
})

const triggerLogoUpload = () => {
  logoInputRef.value?.click()
}

const triggerBannerUpload = () => {
  bannerInputRef.value?.click()
}

const handleLogoChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    logoFile.value = file
    logoPreview.value = URL.createObjectURL(file)
  }
}

const handleBannerChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    bannerFile.value = file
    bannerPreview.value = URL.createObjectURL(file)
  }
}

const handleSaveAppearance = async () => {
  isSaving.value = true
  savedMessage.value = null
  errorMessage.value = null

  try {
    const success = await partnersStore.updateMyDealership({
      name: storeData.name.trim(),
      address: storeData.address.trim(),
      phone: storeData.phone?.trim() || '+51 987654321',
      email: storeData.email?.trim() || iamStore.currentUser?.username || localStorage.getItem('user_email') || 'contacto@concesionaria.pe',
      hours: storeData.hours.trim(),
      operatingHours: storeData.hours.trim(),
      description: storeData.description.trim()
    })

    if (!success) {
      errorMessage.value = partnersStore.error || t('storeAppearance.saveErrorDefault')
      toast.error(errorMessage.value)
      return
    }

    if (logoFile.value) {
      await partnersStore.uploadDealershipLogo(logoFile.value)
      logoFile.value = null
    }

    if (bannerFile.value) {
      await partnersStore.uploadDealershipBanner(bannerFile.value)
      bannerFile.value = null
    }

    const refreshed = await partnersStore.fetchMyDealership()
    if (refreshed) {
      storeData.name = refreshed.name || storeData.name
      storeData.address = refreshed.address || storeData.address
      storeData.hours = refreshed.hours || refreshed.operatingHours || storeData.hours
      storeData.description = refreshed.description || storeData.description
      if (refreshed.logoUrl) logoPreview.value = refreshed.logoUrl
      if (refreshed.bannerUrl) bannerPreview.value = refreshed.bannerUrl
    }

    savedMessage.value = t('storeAppearance.saveSuccess')
    toast.success(savedMessage.value)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || t('storeAppearance.saveError')
    toast.error(errorMessage.value)
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
</style>


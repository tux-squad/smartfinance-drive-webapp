<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'

export interface IdentityPayload {
  dni: string
  fullLegalNames: string
  dateOfBirth: string
  phoneCountryCode: string
  mobilePhone: string
  employmentStatus: string
  monthlyIncomeAmount: number
  monthlyIncomeCurrency: string
}

const props = defineProps<{
  isLookingUpDni: boolean
  isSubmitting: boolean
  isFinalStep: boolean
  reniecFullName?: string
}>()

const emit = defineEmits<{
  'lookup-dni': [dni: string]
  back: []
  submit: [payload: IdentityPayload]
}>()

const { t } = useI18n()

const dni = ref('')
const fullLegalNames = ref(props.reniecFullName || '')
const dateOfBirth = ref('')
const mobilePhone = ref('')
const employmentStatus = ref('EMPLOYED')
const monthlyIncomeAmount = ref<number | null>(3500)
const monthlyIncomeCurrency = ref('PEN')
const localError = ref<string | null>(null)

const employmentOptions = [
  { label: 'Dependiente (Planilla)', value: 'EMPLOYED' },
  { label: 'Independiente / RHE', value: 'SELF_EMPLOYED' },
  { label: 'Empresario / Dueño de negocio', value: 'BUSINESS_OWNER' },
  { label: 'Jubilado', value: 'RETIRED' }
]

const currencyOptions = [
  { label: 'PEN (S/)', value: 'PEN' },
  { label: 'USD ($)', value: 'USD' }
]

const resolvedFullName = computed({
  get: () => fullLegalNames.value || props.reniecFullName || '',
  set: (val: string) => {
    fullLegalNames.value = val
  }
})

const handleDniInput = () => {
  dni.value = dni.value.replace(/\D/g, '').slice(0, 8)
  if (dni.value.length === 8) {
    emit('lookup-dni', dni.value)
  }
}

const handlePhoneInput = () => {
  mobilePhone.value = mobilePhone.value.replace(/\D/g, '').slice(0, 9)
}

const handleSubmit = () => {
  localError.value = null
  const cleanDni = dni.value.trim()
  const cleanName = resolvedFullName.value.trim()
  const cleanPhone = mobilePhone.value.trim()

  if (!/^\d{8}$/.test(cleanDni)) {
    localError.value = 'El DNI debe tener exactamente 8 dígitos.'
    return
  }
  if (!cleanName) {
    localError.value = 'Ingresa tus nombres y apellidos legales.'
    return
  }
  if (!dateOfBirth.value) {
    localError.value = 'Ingresa tu fecha de nacimiento.'
    return
  }
  if (!/^9\d{8}$/.test(cleanPhone)) {
    localError.value = 'Ingresa un celular peruano válido de 9 dígitos (inicia en 9).'
    return
  }
  if (monthlyIncomeAmount.value === null || monthlyIncomeAmount.value < 0) {
    localError.value = 'Ingresa un ingreso mensual válido.'
    return
  }

  emit('submit', {
    dni: cleanDni,
    fullLegalNames: cleanName,
    dateOfBirth: dateOfBirth.value,
    phoneCountryCode: '+51',
    mobilePhone: cleanPhone,
    employmentStatus: employmentStatus.value,
    monthlyIncomeAmount: monthlyIncomeAmount.value,
    monthlyIncomeCurrency: monthlyIncomeCurrency.value
  })
}
</script>

<template>
  <div class="space-y-4">
    <!-- DNI + RENIEC Lookup -->
    <div class="space-y-1.5">
      <label for="signup-dni" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
        {{ t('iam.signUpSteps.dni') }}
      </label>
      <div class="flex gap-2">
        <InputText
          id="signup-dni"
          v-model="dni"
          maxlength="8"
          inputmode="numeric"
          class="flex-1 font-mono"
          :placeholder="t('iam.signUpSteps.dniPlaceholder')"
          @input="handleDniInput"
        />
        <Button
          type="button"
          outlined
          :loading="isLookingUpDni"
          :disabled="dni.length !== 8"
          :label="t('iam.signUpSteps.lookupReniec')"
          @click="emit('lookup-dni', dni)"
        />
      </div>
    </div>

    <!-- Full Legal Names -->
    <div class="space-y-1.5">
      <label for="signup-fullname" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
        {{ t('iam.signUpSteps.fullLegalNames') }}
      </label>
      <InputText
        id="signup-fullname"
        v-model="resolvedFullName"
        fluid
        placeholder="Juan Carlos Pérez García"
      />
    </div>

    <!-- Date of Birth & Mobile Phone -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div class="space-y-1.5">
        <label for="signup-dob" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
          {{ t('iam.signUpSteps.dateOfBirth') }}
        </label>
        <InputText
          id="signup-dob"
          v-model="dateOfBirth"
          type="date"
          fluid
        />
      </div>

      <div class="space-y-1.5">
        <label for="signup-phone" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
          {{ t('iam.signUpSteps.phone') }}
        </label>
        <div class="flex items-center gap-2">
          <span class="px-3 py-2 rounded-md border border-surface-300 dark:border-surface-700 bg-surface-100 dark:bg-surface-800 text-sm font-mono text-surface-700 dark:text-surface-300">
            +51
          </span>
          <InputText
            id="signup-phone"
            v-model="mobilePhone"
            maxlength="9"
            inputmode="numeric"
            class="flex-1 font-mono"
            :placeholder="t('iam.signUpSteps.phonePlaceholder')"
            @input="handlePhoneInput"
          />
        </div>
      </div>
    </div>

    <!-- Employment Status & Monthly Income -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="space-y-1.5">
        <label for="signup-employment" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
          {{ t('iam.signUpSteps.employmentStatus') }}
        </label>
        <Select
          inputId="signup-employment"
          v-model="employmentStatus"
          :options="employmentOptions"
          optionLabel="label"
          optionValue="value"
          fluid
        />
      </div>

      <div class="space-y-1.5">
        <label for="signup-income" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
          {{ t('iam.signUpSteps.monthlyIncome') }}
        </label>
        <InputNumber
          inputId="signup-income"
          v-model="monthlyIncomeAmount"
          :min="0"
          :minFractionDigits="0"
          :maxFractionDigits="2"
          fluid
        />
      </div>

      <div class="space-y-1.5">
        <label for="signup-currency" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
          {{ t('iam.signUpSteps.currency') }}
        </label>
        <Select
          inputId="signup-currency"
          v-model="monthlyIncomeCurrency"
          :options="currencyOptions"
          optionLabel="label"
          optionValue="value"
          fluid
        />
      </div>
    </div>

    <p v-if="localError" class="text-xs text-red-600 dark:text-red-400 font-medium">
      {{ localError }}
    </p>

    <!-- Actions -->
    <div class="flex items-center gap-3 pt-2">
      <Button
        type="button"
        outlined
        severity="secondary"
        :label="t('iam.signUpSteps.backBtn')"
        icon="pi pi-arrow-left"
        @click="emit('back')"
      />
      <Button
        type="button"
        class="flex-1"
        :loading="isSubmitting"
        :label="isFinalStep ? t('iam.signUpSteps.completeSignUpBtn') : t('iam.signUpSteps.continueBtn')"
        icon="pi pi-check"
        iconPos="right"
        @click="handleSubmit"
      />
    </div>
  </div>
</template>

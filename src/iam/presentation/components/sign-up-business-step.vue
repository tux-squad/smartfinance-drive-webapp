<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import type { AccountType } from './sign-up-credentials-step.vue'

export interface BusinessPayload {
  ruc: string
  companyName: string
}

const props = defineProps<{
  accountType: AccountType
  isLookingUpRuc: boolean
  isSubmitting: boolean
  sunatRazonSocial?: string
}>()

const emit = defineEmits<{
  'lookup-ruc': [ruc: string]
  back: []
  submit: [payload: BusinessPayload]
}>()

const { t } = useI18n()

const ruc = ref('')
const companyName = ref('')
const localError = ref<string | null>(null)

const resolvedCompanyName = computed({
  get: () => companyName.value || props.sunatRazonSocial || '',
  set: (val: string) => {
    companyName.value = val
  }
})

const handleRucInput = () => {
  ruc.value = ruc.value.replace(/\D/g, '').slice(0, 11)
  if (ruc.value.length === 11) {
    emit('lookup-ruc', ruc.value)
  }
}

const handleSubmit = () => {
  localError.value = null
  if (!/^\d{11}$/.test(ruc.value)) {
    localError.value = 'El RUC corporativo debe tener exactamente 11 dígitos.'
    return
  }
  if (!resolvedCompanyName.value.trim()) {
    localError.value =
      props.accountType === 'dealer'
        ? 'Ingresa la razón social de la concesionaria.'
        : 'Ingresa el nombre de la entidad financiera.'
    return
  }

  emit('submit', {
    ruc: ruc.value,
    companyName: resolvedCompanyName.value.trim()
  })
}
</script>

<template>
  <div class="space-y-4">
    <div class="space-y-1.5">
      <label for="signup-ruc" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
        {{ t('iam.signUpSteps.ruc') }}
      </label>
      <div class="flex gap-2">
        <InputText
          id="signup-ruc"
          v-model="ruc"
          maxlength="11"
          inputmode="numeric"
          class="flex-1 font-mono"
          :placeholder="t('iam.signUpSteps.rucPlaceholder')"
          @input="handleRucInput"
        />
        <Button
          type="button"
          outlined
          :loading="isLookingUpRuc"
          :disabled="ruc.length !== 11"
          :label="t('iam.signUpSteps.lookupSunat')"
          @click="emit('lookup-ruc', ruc)"
        />
      </div>
      <p class="text-xs text-surface-500 dark:text-surface-400">
        {{ accountType === 'dealer' ? t('iam.step2DealerTitle') : t('iam.step2BankTitle') }}
      </p>
    </div>

    <div class="space-y-1.5">
      <label for="signup-company" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
        {{ accountType === 'dealer' ? t('iam.companyName') : t('iam.institutionName') }}
      </label>
      <InputText
        id="signup-company"
        v-model="resolvedCompanyName"
        fluid
        :placeholder="accountType === 'dealer' ? t('iam.companyNamePlaceholder') : t('iam.institutionNamePlaceholder')"
      />
    </div>

    <p v-if="localError" class="text-xs text-red-600 dark:text-red-400 font-medium">
      {{ localError }}
    </p>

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
        :label="t('iam.signUpSteps.completeSignUpBtn')"
        icon="pi pi-check"
        iconPos="right"
        @click="handleSubmit"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputOtp from 'primevue/inputotp'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Tag from 'primevue/tag'

export type AccountType = 'buyer' | 'dealer' | 'bank'

export interface CredentialsPayload {
  accountType: AccountType
  email: string
  password: string
  termsAccepted: boolean
}

const props = defineProps<{
  initialEmail?: string
  initialAccountType?: AccountType
  resumeVerification?: boolean
  emailVerified: boolean
  otpError?: boolean
  isLoading: boolean
  isVerifyingOtp: boolean
}>()

const emit = defineEmits<{
  'send-otp': [payload: CredentialsPayload]
  'verify-otp': [payload: { email: string; code: string }]
  continue: [payload: CredentialsPayload]
}>()

const { t } = useI18n()

const accountType = ref<AccountType>(props.initialAccountType || 'buyer')
const email = ref(props.initialEmail || '')
const password = ref('')
const confirmPassword = ref('')
const termsAccepted = ref(true)
const otpCode = ref('')
const otpSent = ref(!!props.resumeVerification)
const resendCooldown = ref(0)
const localError = ref<string | null>(null)
let cooldownTimer: ReturnType<typeof setInterval> | null = null

const startCooldown = () => {
  resendCooldown.value = 60
  if (cooldownTimer) clearInterval(cooldownTimer)
  cooldownTimer = setInterval(() => {
    if (resendCooldown.value <= 1) {
      resendCooldown.value = 0
      if (cooldownTimer) clearInterval(cooldownTimer)
      cooldownTimer = null
    } else {
      resendCooldown.value -= 1
    }
  }, 1000)
}

watch(
  () => props.otpError,
  (hasError) => {
    if (hasError && otpCode.value.length === 6) {
      otpCode.value = ''
    }
  }
)

onBeforeUnmount(() => {
  if (cooldownTimer) clearInterval(cooldownTimer)
})

const accountOptions = computed(() => [
  {
    value: 'buyer' as AccountType,
    label: t('iam.accountTypeBuyer'),
    desc: t('iam.accountTypeBuyerDesc'),
    icon: 'pi pi-user'
  },
  {
    value: 'dealer' as AccountType,
    label: t('iam.accountTypeDealer'),
    desc: t('iam.accountTypeDealerDesc'),
    icon: 'pi pi-car'
  },
  {
    value: 'bank' as AccountType,
    label: t('iam.accountTypeBank'),
    desc: t('iam.accountTypeBankDesc'),
    icon: 'pi pi-building'
  }
])

const validateCredentials = (): boolean => {
  localError.value = null
  const cleanEmail = email.value.trim()

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    localError.value = 'Ingresa un correo electrónico válido.'
    return false
  }

  if (!props.resumeVerification) {
    if (password.value.length < 8 || !/[A-Z]/.test(password.value)) {
      localError.value = t('iam.passwordHelp')
      return false
    }
    if (password.value !== confirmPassword.value) {
      localError.value = 'Las contraseñas no coinciden.'
      return false
    }
    if (!termsAccepted.value) {
      localError.value = 'Debes aceptar los términos y condiciones.'
      return false
    }
  }
  return true
}

const handleSendOtp = () => {
  if (!validateCredentials() || resendCooldown.value > 0) return
  otpSent.value = true
  otpCode.value = ''
  startCooldown()
  emit('send-otp', {
    accountType: accountType.value,
    email: email.value.trim(),
    password: password.value,
    termsAccepted: termsAccepted.value
  })
}

const handleVerifyOtp = () => {
  localError.value = null
  const cleanCode = otpCode.value.replace(/\D/g, '').slice(0, 6)
  if (cleanCode.length !== 6) {
    localError.value = 'Ingresa el código de 6 dígitos enviado a tu correo.'
    return
  }
  emit('verify-otp', { email: email.value.trim(), code: cleanCode })
}

const handleOtpChange = (value: string | undefined) => {
  const cleanCode = (value || '').replace(/\D/g, '').slice(0, 6)
  if (cleanCode.length === 6 && !props.isVerifyingOtp && !props.emailVerified) {
    emit('verify-otp', { email: email.value.trim(), code: cleanCode })
  }
}

const handleContinue = () => {
  if (!validateCredentials()) return
  emit('continue', {
    accountType: accountType.value,
    email: email.value.trim(),
    password: password.value,
    termsAccepted: termsAccepted.value
  })
}
</script>

<template>
  <div class="space-y-4">
    <!-- Account Type Selector -->
    <div v-if="!resumeVerification" class="space-y-2">
      <label class="block text-sm font-medium text-surface-700 dark:text-surface-200">
        {{ t('iam.accountType') }}
      </label>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          v-for="opt in accountOptions"
          :key="opt.value"
          type="button"
          @click="accountType = opt.value"
          class="p-3 rounded-xl border text-left transition-colors flex flex-col gap-1.5 cursor-pointer"
          :class="
            accountType === opt.value
              ? 'border-primary bg-primary-50/70 dark:bg-primary-950/30 ring-1 ring-primary'
              : 'border-surface-200 dark:border-surface-700 hover:border-surface-300 dark:hover:border-surface-600'
          "
        >
          <i
            :class="[opt.icon, 'text-sm', accountType === opt.value ? 'text-primary' : 'text-surface-500']"
          />
          <span class="text-xs font-semibold text-surface-900 dark:text-surface-100 leading-tight">
            {{ opt.label }}
          </span>
          <span class="text-[11px] text-surface-500 dark:text-surface-400 leading-snug line-clamp-2">
            {{ opt.desc }}
          </span>
        </button>
      </div>
    </div>

    <!-- Email + OTP Action -->
    <div class="space-y-1.5">
      <div class="flex items-center justify-between gap-2">
        <label for="signup-email" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
          {{ t('iam.email') }}
        </label>
        <Tag
          v-if="emailVerified"
          severity="info"
          :value="t('iam.signUpSteps.emailVerifiedBadge')"
          icon="pi pi-check-circle"
        />
      </div>
      <div class="flex gap-2">
        <IconField class="flex-1">
          <InputIcon class="pi pi-envelope" />
          <InputText
            id="signup-email"
            v-model="email"
            type="email"
            required
            :disabled="emailVerified"
            autocomplete="email"
            fluid
            :placeholder="t('iam.emailPlaceholder')"
          />
        </IconField>
        <Button
          v-if="!emailVerified"
          type="button"
          outlined
          :loading="isLoading"
          :disabled="resendCooldown > 0"
          :label="
            resendCooldown > 0
              ? `${resendCooldown}s`
              : otpSent
                ? t('iam.signUpSteps.resendOtp')
                : t('iam.signUpSteps.sendOtp')
          "
          @click="handleSendOtp"
        />
      </div>
    </div>

    <!-- OTP Code Input (6-cell InputOtp with paste & one-time-code autofill) -->
    <div v-if="otpSent && !emailVerified" class="p-4 rounded-xl bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-800 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <label for="signup-otp" class="block text-xs font-medium text-surface-700 dark:text-surface-300">
          {{ t('iam.signUpSteps.otpLabel') }}
        </label>
        <span class="text-[11px] text-surface-400">6 dígitos</span>
      </div>
      <div class="flex flex-col sm:flex-row sm:items-center gap-3">
        <InputOtp
          id="signup-otp"
          v-model="otpCode"
          :length="6"
          integerOnly
          :invalid="Boolean(otpError)"
          :pt="{
            pcInputText: {
              root: {
                autocomplete: 'one-time-code',
                inputmode: 'numeric'
              }
            }
          }"
          @update:modelValue="handleOtpChange"
        />
        <Button
          type="button"
          :loading="isVerifyingOtp"
          :disabled="otpCode.length !== 6"
          :label="t('iam.signUpSteps.verifyOtp')"
          @click="handleVerifyOtp"
        />
      </div>
    </div>

    <!-- Passwords (only on fresh registration) -->
    <template v-if="!resumeVerification">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="space-y-1.5">
          <label for="signup-password-input" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
            {{ t('iam.password') }}
          </label>
          <Password
            inputId="signup-password-input"
            v-model="password"
            :feedback="false"
            toggleMask
            required
            autocomplete="new-password"
            fluid
            :placeholder="t('iam.passwordPlaceholder')"
          />
        </div>

        <div class="space-y-1.5">
          <label for="signup-confirm-input" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
            {{ t('iam.signUpSteps.confirmPassword') }}
          </label>
          <Password
            inputId="signup-confirm-input"
            v-model="confirmPassword"
            :feedback="false"
            toggleMask
            required
            autocomplete="new-password"
            fluid
            :placeholder="t('iam.signUpSteps.confirmPasswordPlaceholder')"
          />
        </div>
      </div>

      <p class="text-xs text-surface-500 dark:text-surface-400">
        {{ t('iam.passwordHelp') }}
      </p>

      <div class="flex items-start gap-2 pt-1">
        <Checkbox v-model="termsAccepted" :binary="true" inputId="signup-terms" class="mt-0.5" />
        <label for="signup-terms" class="text-xs text-surface-600 dark:text-surface-400 cursor-pointer leading-relaxed">
          {{ t('iam.signUpSteps.acceptTermsPrefix') }}
          <router-link
            to="/terms"
            target="_blank"
            rel="noopener noreferrer"
            class="font-semibold text-primary hover:underline"
            @click.stop
          >
            {{ t('iam.signUpSteps.acceptTermsLink') }}
          </router-link>
        </label>
      </div>
    </template>

    <p v-if="localError" class="text-xs text-red-600 dark:text-red-400 font-medium">
      {{ localError }}
    </p>

    <Button
      type="button"
      :disabled="!emailVerified || isLoading"
      :label="t('iam.signUpSteps.continueBtn')"
      icon="pi pi-arrow-right"
      iconPos="right"
      fluid
      @click="handleContinue"
    />
  </div>
</template>

<style scoped>
:deep(.p-password),
:deep(.p-password-input) {
  width: 100%;
}
</style>

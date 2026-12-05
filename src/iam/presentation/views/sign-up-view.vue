<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Message from 'primevue/message'
import IamLayout from './iam-layout.vue'
import SignUpCredentialsStep, {
  type AccountType,
  type CredentialsPayload
} from '../components/sign-up-credentials-step.vue'
import SignUpIdentityStep, { type IdentityPayload } from '../components/sign-up-identity-step.vue'
import SignUpBusinessStep, { type BusinessPayload } from '../components/sign-up-business-step.vue'
import { useIamStore } from '../../application/iam.store'
import type { OnboardingAccountType } from '../../infrastructure/verification.resource'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const iamStore = useIamStore()

const currentStep = ref<number>(1)
const accountType = ref<AccountType>('buyer')
const credentials = ref<CredentialsPayload | null>(null)
const resumeVerification = ref(false)

onMounted(() => {
  iamStore.error = null
  iamStore.successMessage = null
  iamStore.emailVerified = false
  iamStore.emailVerificationToken = null
  iamStore.onboardingToken = null
  iamStore.reniecData = null
  iamStore.sunatData = null

  if (route.query.step === 'verify') {
    resumeVerification.value = true
    const queryEmail = typeof route.query.email === 'string' ? route.query.email : ''
    if (queryEmail) {
      credentials.value = {
        accountType: 'buyer',
        email: queryEmail,
        password: '',
        termsAccepted: true
      }
    }
  }
})

const steps = computed(() => [
  { step: 1, title: t('iam.signUpSteps.credentials') },
  {
    step: 2,
    title:
      accountType.value === 'buyer'
        ? t('iam.signUpSteps.identity')
        : t('iam.signUpSteps.business')
  }
])

const mapAccountType = (type: AccountType): OnboardingAccountType => {
  if (type === 'dealer') return 'DEALERSHIP'
  if (type === 'bank') return 'FINANCIAL_INSTITUTION'
  return 'BUYER'
}

const handleSendOtp = async (payload: CredentialsPayload) => {
  accountType.value = payload.accountType
  credentials.value = payload
  await iamStore.sendEmailOtp(payload.email)
}

const handleVerifyOtp = async (payload: { email: string; code: string }) => {
  await iamStore.verifyEmailOtp(payload.email, payload.code)
}

const handleCredentialsContinue = (payload: CredentialsPayload) => {
  accountType.value = payload.accountType
  credentials.value = payload
  iamStore.error = null
  iamStore.successMessage = null
  currentStep.value = 2
}

const handleLookupDni = async (dni: string) => {
  await iamStore.lookupDni(dni)
}

const handleLookupRuc = async (ruc: string) => {
  await iamStore.lookupRuc(ruc)
}

const handleIdentitySubmit = async (identityPayload: IdentityPayload) => {
  const email = credentials.value?.email
  if (!email) {
    iamStore.error = 'Falta el correo electrónico de la cuenta.'
    currentStep.value = 1
    return
  }

  // Legacy resume flow when user came from PENDING_VERIFICATION without password
  if (resumeVerification.value && !credentials.value?.password) {
    const ok = await iamStore.verifyOnboardingIdentity({
      email,
      dni: identityPayload.dni,
      fullLegalNames: identityPayload.fullLegalNames || undefined,
      dateOfBirth: identityPayload.dateOfBirth,
      phoneCountryCode: identityPayload.phoneCountryCode,
      mobilePhone: identityPayload.mobilePhone,
      monthlyIncomeAmount: identityPayload.monthlyIncomeAmount,
      monthlyIncomeCurrency: identityPayload.monthlyIncomeCurrency,
      employmentStatus: identityPayload.employmentStatus
    })
    if (ok) {
      iamStore.successMessage = t('iam.signUpSuccess')
      router.push({ name: 'sign-in' })
    }
    return
  }

  const verificationToken = iamStore.emailVerificationToken
  if (!verificationToken || !credentials.value?.password) {
    iamStore.error = 'Debes verificar tu correo electrónico antes de completar el registro.'
    currentStep.value = 1
    return
  }

  const ok = await iamStore.completeOnboarding({
    accountType: 'BUYER',
    email,
    password: credentials.value.password,
    termsAccepted: credentials.value.termsAccepted,
    verificationToken,
    dni: identityPayload.dni,
    fullLegalNames: identityPayload.fullLegalNames || undefined,
    dateOfBirth: identityPayload.dateOfBirth,
    phoneCountryCode: identityPayload.phoneCountryCode,
    mobilePhone: identityPayload.mobilePhone,
    monthlyIncomeAmount: identityPayload.monthlyIncomeAmount,
    monthlyIncomeCurrency: identityPayload.monthlyIncomeCurrency,
    employmentStatus: identityPayload.employmentStatus
  })

  if (ok) {
    const queryRedirect = route.query.redirect as string | undefined
    router.push(queryRedirect || '/vehicles')
  }
}

const handleBusinessSubmit = async (businessPayload: BusinessPayload) => {
  const email = credentials.value?.email
  const verificationToken = iamStore.emailVerificationToken
  if (!email || !verificationToken || !credentials.value?.password) {
    iamStore.error = 'Debes verificar tu correo electrónico antes de completar el registro.'
    currentStep.value = 1
    return
  }

  const ok = await iamStore.completeOnboarding({
    accountType: mapAccountType(accountType.value),
    email,
    password: credentials.value.password,
    termsAccepted: credentials.value.termsAccepted,
    verificationToken,
    ruc: businessPayload.ruc
  })

  if (ok) {
    const queryRedirect = route.query.redirect as string | undefined
    router.push(queryRedirect || (accountType.value === 'dealer' ? '/dealer/inventory' : '/concessionaries/entities'))
  }
}
</script>

<template>
  <IamLayout wide>
    <div class="space-y-6">
      <!-- Header -->
      <div class="space-y-1.5">
        <h2 class="text-2xl font-bold tracking-tight text-surface-900 dark:text-surface-0">
          {{ t('iam.signUpTitle') }}
        </h2>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ t('iam.signUpSubtitle') }}
        </p>
      </div>

      <!-- Clean 2-Step Progress -->
      <nav aria-label="Progress" class="flex items-center gap-2">
        <div
          v-for="(item, idx) in steps"
          :key="item.step"
          class="flex items-center gap-2"
          :class="idx < steps.length - 1 ? 'flex-1' : ''"
        >
          <div class="flex items-center gap-2 shrink-0">
            <span
              class="w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center transition-colors"
              :class="
                currentStep === item.step
                  ? 'bg-primary text-white'
                  : currentStep > item.step
                    ? 'bg-primary/15 text-primary'
                    : 'bg-surface-100 dark:bg-surface-800 text-surface-500'
              "
            >
              <i v-if="currentStep > item.step" class="pi pi-check text-xs" />
              <span v-else>{{ item.step }}</span>
            </span>
            <span
              class="text-xs font-medium hidden sm:inline"
              :class="currentStep >= item.step ? 'text-surface-900 dark:text-surface-100' : 'text-surface-400'"
            >
              {{ item.title }}
            </span>
          </div>
          <div
            v-if="idx < steps.length - 1"
            class="h-px flex-1 transition-colors"
            :class="currentStep > item.step ? 'bg-primary' : 'bg-surface-200 dark:bg-surface-800'"
          />
        </div>
      </nav>

      <!-- Feedback Messages -->
      <Message
        v-if="iamStore.successMessage"
        severity="success"
        :closable="true"
        @close="iamStore.successMessage = null"
      >
        <span class="text-sm">{{ iamStore.successMessage }}</span>
      </Message>

      <Message
        v-if="iamStore.error"
        severity="error"
        :closable="true"
        @close="iamStore.error = null"
      >
        <span class="text-sm">{{ iamStore.error }}</span>
      </Message>

      <!-- Step 1: Account & Email OTP -->
      <SignUpCredentialsStep
        v-show="currentStep === 1"
        :initial-email="credentials?.email"
        :initial-account-type="accountType"
        :resume-verification="resumeVerification"
        :email-verified="iamStore.emailVerified"
        :otp-error="Boolean(iamStore.error && currentStep === 1 && !iamStore.emailVerified)"
        :is-loading="iamStore.isLoading"
        :is-verifying-otp="iamStore.isVerifyingOtp"
        @send-otp="handleSendOtp"
        @verify-otp="handleVerifyOtp"
        @continue="handleCredentialsContinue"
      />

      <!-- Step 2A: Buyer Identity (RENIEC) -->
      <SignUpIdentityStep
        v-if="accountType === 'buyer'"
        v-show="currentStep === 2"
        :is-looking-up-dni="iamStore.isLookingUpDni"
        :is-submitting="iamStore.isLoading"
        :is-final-step="true"
        :reniec-full-name="iamStore.reniecData?.fullLegalName"
        @lookup-dni="handleLookupDni"
        @back="currentStep = 1"
        @submit="handleIdentitySubmit"
      />

      <!-- Step 2B: Dealership / Financial Institution (SUNAT) -->
      <SignUpBusinessStep
        v-else
        v-show="currentStep === 2"
        :account-type="accountType"
        :is-looking-up-ruc="iamStore.isLookingUpRuc"
        :is-submitting="iamStore.isLoading"
        :sunat-razon-social="iamStore.sunatData?.razonSocial"
        @lookup-ruc="handleLookupRuc"
        @back="currentStep = 1"
        @submit="handleBusinessSubmit"
      />

      <!-- Sign In Footer Link -->
      <p class="text-center text-sm text-surface-500 dark:text-surface-400 pt-4 border-t border-surface-200 dark:border-surface-800">
        {{ t('iam.hasAccount') }}
        <router-link to="/iam/sign-in" class="font-semibold text-primary hover:underline ml-1">
          {{ t('iam.signInLink') }}
        </router-link>
      </p>
    </div>
  </IamLayout>
</template>

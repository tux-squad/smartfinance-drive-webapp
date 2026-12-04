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
import { SignUpCommand } from '../../domain/sign-up.command'
import { SignInCommand } from '../../domain/sign-in.command'
import { RoleRequestCommand } from '../../domain/role-request.command'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const iamStore = useIamStore()

const currentStep = ref<number>(1)
const accountType = ref<AccountType>('buyer')
const credentials = ref<CredentialsPayload | null>(null)
const identity = ref<IdentityPayload | null>(null)
const resumeVerification = ref(false)
const registrationCreated = ref(false)

onMounted(() => {
  iamStore.error = null
  iamStore.successMessage = null
  iamStore.emailVerified = false
  iamStore.reniecData = null
  iamStore.sunatData = null

  if (route.query.step === 'verify') {
    resumeVerification.value = true
    registrationCreated.value = true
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

const steps = computed(() => {
  const base = [
    { step: 1, title: t('iam.signUpSteps.credentials') },
    { step: 2, title: t('iam.signUpSteps.identity') }
  ]
  if (accountType.value !== 'buyer') {
    base.push({ step: 3, title: t('iam.signUpSteps.business') })
  }
  return base
})

const handleSendOtp = async (payload: CredentialsPayload) => {
  accountType.value = payload.accountType
  credentials.value = payload

  if (!registrationCreated.value) {
    const ok = await iamStore.signUp(
      new SignUpCommand({
        username: payload.email,
        email: payload.email,
        password: payload.password,
        roles: ['ROLE_USER']
      })
    )
    if (!ok) return
    registrationCreated.value = true
  }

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

const completeOnboardingAndSignIn = async (identityPayload: IdentityPayload, businessPayload?: BusinessPayload) => {
  const email = credentials.value?.email
  if (!email) {
    iamStore.error = 'Falta el correo electrónico de la cuenta.'
    currentStep.value = 1
    return
  }

  const verifiedOk = await iamStore.verifyOnboardingIdentity({
    email,
    dni: identityPayload.dni,
    fullLegalNames: identityPayload.fullLegalNames,
    dateOfBirth: identityPayload.dateOfBirth,
    phoneCountryCode: identityPayload.phoneCountryCode,
    mobilePhone: identityPayload.mobilePhone,
    monthlyIncomeAmount: identityPayload.monthlyIncomeAmount,
    monthlyIncomeCurrency: identityPayload.monthlyIncomeCurrency,
    employmentStatus: identityPayload.employmentStatus
  })
  if (!verifiedOk) return

  if (!credentials.value?.password) {
    iamStore.successMessage = t('iam.signUpSuccess')
    router.push({ name: 'sign-in' })
    return
  }

  const signedIn = await iamStore.signIn(
    new SignInCommand({
      username: email,
      password: credentials.value.password
    })
  )
  if (!signedIn) {
    router.push({ name: 'sign-in' })
    return
  }

  if (businessPayload && accountType.value !== 'buyer') {
    const userId = iamStore.currentUser?.id || localStorage.getItem('user_id') || ''
    const roleCmd = new RoleRequestCommand({
      userId,
      ruc: businessPayload.ruc,
      companyName: businessPayload.companyName
    })

    if (accountType.value === 'dealer') {
      const ok = await iamStore.requestDealerRole(roleCmd)
      if (!ok) return
      router.push('/dealer/inventory')
      return
    }

    if (accountType.value === 'bank') {
      const ok = await iamStore.requestFinancialInstitutionRole(roleCmd)
      if (!ok) return
      router.push('/concessionaries/entities')
      return
    }
  }

  router.push('/vehicles')
}

const handleIdentitySubmit = async (payload: IdentityPayload) => {
  identity.value = payload
  if (accountType.value === 'buyer') {
    await completeOnboardingAndSignIn(payload)
    return
  }
  iamStore.error = null
  currentStep.value = 3
}

const handleBusinessSubmit = async (payload: BusinessPayload) => {
  if (!identity.value) {
    currentStep.value = 2
    return
  }
  await completeOnboardingAndSignIn(identity.value, payload)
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

      <!-- Clean Stepper -->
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

      <!-- Active Step -->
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

      <SignUpIdentityStep
        v-show="currentStep === 2"
        :is-looking-up-dni="iamStore.isLookingUpDni"
        :is-submitting="iamStore.isLoading"
        :is-final-step="accountType === 'buyer'"
        :reniec-full-name="iamStore.reniecData?.fullLegalName"
        @lookup-dni="handleLookupDni"
        @back="currentStep = 1"
        @submit="handleIdentitySubmit"
      />

      <SignUpBusinessStep
        v-if="accountType !== 'buyer'"
        v-show="currentStep === 3"
        :account-type="accountType"
        :is-looking-up-ruc="iamStore.isLookingUpRuc"
        :is-submitting="iamStore.isLoading"
        :sunat-razon-social="iamStore.sunatData?.razonSocial"
        @lookup-ruc="handleLookupRuc"
        @back="currentStep = 2"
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

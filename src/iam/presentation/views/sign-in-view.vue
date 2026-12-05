<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Password from 'primevue/password'
import IamLayout from './iam-layout.vue'
import { useIamStore } from '../../application/iam.store'
import { SignInCommand } from '../../domain/sign-in.command'

const STORAGE_REMEMBERED_EMAIL = 'smartfinance_remembered_username'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const iamStore = useIamStore()

const username = ref('')
const password = ref('')
const rememberMe = ref(true)

onMounted(() => {
  iamStore.error = null
  iamStore.pendingVerificationEmail = null

  if (route.query.expired === '1') {
    iamStore.error = t('iam.sessionExpired')
  }

  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_REMEMBERED_EMAIL)
    if (saved) {
      username.value = saved
      rememberMe.value = true
    }
  }
})

const getRoleRedirect = (userRoles: string[] = []): string => {
  if (userRoles.includes('ROLE_ADMIN')) return '/home'
  if (userRoles.includes('ROLE_DEALER')) return '/dealer/inventory'
  if (userRoles.includes('ROLE_FINANCIAL_INSTITUTION') || userRoles.includes('ROLE_FINANCIAL_ANALYST')) {
    return '/concessionaries/entities'
  }
  return '/vehicles'
}

const handleSignIn = async () => {
  iamStore.error = null
  iamStore.pendingVerificationEmail = null

  const cleanEmail = username.value.trim()
  const cleanPassword = password.value

  if (typeof window !== 'undefined') {
    if (rememberMe.value && cleanEmail) {
      localStorage.setItem(STORAGE_REMEMBERED_EMAIL, cleanEmail)
    } else {
      localStorage.removeItem(STORAGE_REMEMBERED_EMAIL)
    }
  }

  const command = new SignInCommand({
    username: cleanEmail,
    password: cleanPassword
  })

  const success = await iamStore.signIn(command)
  if (success) {
    const queryRedirect = route.query.redirect as string | undefined
    const redirectPath =
      queryRedirect && queryRedirect !== '/' && queryRedirect !== '/home'
        ? queryRedirect
        : getRoleRedirect(iamStore.roles)
    router.push(redirectPath)
  }
}

const goToPendingVerification = () => {
  const email = iamStore.pendingVerificationEmail || username.value.trim()
  iamStore.error = null
  iamStore.pendingVerificationEmail = null
  router.push({
    name: 'sign-up',
    query: email ? { step: 'verify', email } : { step: 'verify' }
  })
}
</script>

<template>
  <IamLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="space-y-1.5">
        <h2 class="text-2xl font-bold tracking-tight text-surface-900 dark:text-surface-0">
          {{ t('iam.signInTitle') }}
        </h2>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ t('iam.signInSubtitle') }}
        </p>
      </div>

      <!-- Pending Account Verification Banner (API 1.5: accountPendingVerification) -->
      <Message
        v-if="iamStore.pendingVerificationEmail && iamStore.error"
        severity="warn"
        :closable="true"
        @close="iamStore.error = null; iamStore.pendingVerificationEmail = null"
      >
        <div class="space-y-2 text-sm">
          <p class="font-semibold">{{ t('iam.pendingVerificationTitle') }}</p>
          <p class="text-xs opacity-90">{{ iamStore.error }}</p>
          <Button
            type="button"
            size="small"
            severity="warn"
            outlined
            icon="pi pi-arrow-right"
            iconPos="right"
            :label="t('iam.pendingVerificationAction')"
            @click="goToPendingVerification"
          />
        </div>
      </Message>

      <!-- Standard Auth Error -->
      <Message
        v-else-if="iamStore.error"
        severity="error"
        :closable="true"
        @close="iamStore.error = null"
      >
        <span class="text-sm">{{ iamStore.error }}</span>
      </Message>

      <!-- Sign-In Form -->
      <form class="space-y-4" @submit.prevent="handleSignIn">
        <div class="space-y-1.5">
          <label for="username" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
            {{ t('iam.email') }}
          </label>
          <IconField class="w-full">
            <InputIcon class="pi pi-envelope" />
            <InputText
              id="username"
              v-model="username"
              type="email"
              required
              autocomplete="email"
              fluid
              :placeholder="t('iam.emailPlaceholder')"
            />
          </IconField>
        </div>

        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <label for="password-input" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
              {{ t('iam.password') }}
            </label>
            <router-link
              to="/iam/forgot-password"
              class="text-xs font-medium text-primary hover:underline"
            >
              {{ t('iam.forgotPasswordLink') }}
            </router-link>
          </div>
          <Password
            id="password"
            inputId="password-input"
            v-model="password"
            :feedback="false"
            toggleMask
            required
            autocomplete="current-password"
            fluid
            :placeholder="t('iam.passwordPlaceholder')"
          />
        </div>

        <div class="flex items-center gap-2 pt-1">
          <Checkbox
            v-model="rememberMe"
            :binary="true"
            inputId="remember-me"
          />
          <label
            for="remember-me"
            class="text-sm text-surface-600 dark:text-surface-400 cursor-pointer"
          >
            {{ t('iam.rememberMe') }}
          </label>
        </div>

        <Button
          type="submit"
          :loading="iamStore.isLoading"
          :label="iamStore.isLoading ? t('iam.signingIn') : t('iam.signInBtn')"
          fluid
          class="mt-2"
        />
      </form>

      <!-- Sign Up Footer Link -->
      <p class="text-center text-sm text-surface-500 dark:text-surface-400 pt-4 border-t border-surface-200 dark:border-surface-800">
        {{ t('iam.noAccount') }}
        <router-link
          :to="{ name: 'sign-up', query: route.query.redirect ? { redirect: route.query.redirect } : undefined }"
          class="font-semibold text-primary hover:underline ml-1"
        >
          {{ t('iam.signUpLink') }}
        </router-link>
      </p>
    </div>
  </IamLayout>
</template>

<style scoped>
:deep(.p-password),
:deep(.p-password-input) {
  width: 100%;
}
</style>

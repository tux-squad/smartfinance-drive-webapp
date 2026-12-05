<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Password from 'primevue/password'
import IamLayout from './iam-layout.vue'
import { useIamStore } from '../../application/iam.store'
import { PasswordResetCommand } from '../../domain/password-reset.command'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const iamStore = useIamStore()

const resetToken = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const accountEmail = ref('')

const passwordCriteria = computed(() => {
  const val = newPassword.value || ''
  return {
    minLength: val.length >= 8,
    hasUpper: /[A-Z]/.test(val),
    hasNumber: /[0-9]/.test(val),
    hasSpecial: /[@$!%*?&#^+=._-]/.test(val)
  }
})

const isPasswordValid = computed(() => {
  const c = passwordCriteria.value
  return c.minLength && c.hasUpper && c.hasNumber && c.hasSpecial
})

onMounted(() => {
  iamStore.successMessage = null
  iamStore.error = null

  if (route.query.token && typeof route.query.token === 'string') {
    resetToken.value = route.query.token
  }
  if (route.query.email && typeof route.query.email === 'string') {
    accountEmail.value = route.query.email
  }
})

const handlePasswordReset = async () => {
  iamStore.error = null

  if (!resetToken.value.trim()) {
    iamStore.error = 'Por favor ingrese el token de recuperación.'
    return
  }

  if (!isPasswordValid.value) {
    iamStore.error = 'La contraseña debe tener mínimo 8 caracteres, al menos una mayúscula, un número y un carácter especial.'
    return
  }

  if (newPassword.value !== confirmPassword.value) {
    iamStore.error = 'Las contraseñas ingresadas no coinciden.'
    return
  }

  const command = new PasswordResetCommand({
    resetToken: resetToken.value.trim(),
    newPassword: newPassword.value.trim()
  })

  const success = await iamStore.resetPassword(command)
  if (success) {
    setTimeout(() => {
      router.push('/iam/sign-in')
    }, 1500)
  }
}
</script>

<template>
  <IamLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="space-y-1.5">
        <h2 class="text-2xl font-bold tracking-tight text-surface-900 dark:text-surface-0">
          {{ t('iam.resetPasswordTitle') }}
        </h2>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ t('iam.resetPasswordSubtitle') }}
        </p>
        <p v-if="accountEmail" class="text-xs text-surface-500 dark:text-surface-400">
          {{ accountEmail }}
        </p>
      </div>

      <!-- Feedback Messages -->
      <Message v-if="iamStore.successMessage" severity="success" :closable="false">
        <span class="text-sm">{{ iamStore.successMessage }}</span>
      </Message>

      <Message v-if="iamStore.error" severity="error" :closable="true" @close="iamStore.error = null">
        <span class="text-sm">{{ iamStore.error }}</span>
      </Message>

      <!-- Reset Form -->
      <form class="space-y-4" @submit.prevent="handlePasswordReset">
        <div class="space-y-1.5">
          <label for="reset-token" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
            {{ t('iam.resetToken') }}
          </label>
          <IconField class="w-full">
            <InputIcon class="pi pi-key" />
            <InputText
              id="reset-token"
              v-model="resetToken"
              type="text"
              required
              fluid
              class="font-mono"
              :placeholder="t('iam.resetTokenPlaceholder')"
            />
          </IconField>
        </div>

        <div class="space-y-1.5">
          <label for="new-password-input" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
            {{ t('iam.newPassword') }}
          </label>
          <Password
            id="new-password"
            inputId="new-password-input"
            v-model="newPassword"
            required
            :feedback="false"
            toggleMask
            autocomplete="new-password"
            fluid
            :placeholder="t('iam.passwordPlaceholder')"
          />

          <!-- Password criteria -->
          <div
            v-if="newPassword"
            class="p-3 rounded-xl bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-800 grid grid-cols-2 gap-1.5 text-xs"
          >
            <span class="flex items-center gap-1.5" :class="passwordCriteria.minLength ? 'text-primary font-medium' : 'text-surface-400'">
              <i :class="passwordCriteria.minLength ? 'pi pi-check-circle' : 'pi pi-circle'" class="text-[11px]" />
              8+ caracteres
            </span>
            <span class="flex items-center gap-1.5" :class="passwordCriteria.hasUpper ? 'text-primary font-medium' : 'text-surface-400'">
              <i :class="passwordCriteria.hasUpper ? 'pi pi-check-circle' : 'pi pi-circle'" class="text-[11px]" />
              1 Mayúscula
            </span>
            <span class="flex items-center gap-1.5" :class="passwordCriteria.hasNumber ? 'text-primary font-medium' : 'text-surface-400'">
              <i :class="passwordCriteria.hasNumber ? 'pi pi-check-circle' : 'pi pi-circle'" class="text-[11px]" />
              1 Número
            </span>
            <span class="flex items-center gap-1.5" :class="passwordCriteria.hasSpecial ? 'text-primary font-medium' : 'text-surface-400'">
              <i :class="passwordCriteria.hasSpecial ? 'pi pi-check-circle' : 'pi pi-circle'" class="text-[11px]" />
              1 Símbolo
            </span>
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="confirm-password-input" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
            {{ t('iam.signUpSteps.confirmPassword') }}
          </label>
          <Password
            id="confirm-password"
            inputId="confirm-password-input"
            v-model="confirmPassword"
            required
            :feedback="false"
            toggleMask
            autocomplete="new-password"
            fluid
            :invalid="Boolean(confirmPassword && newPassword !== confirmPassword)"
            :placeholder="t('iam.signUpSteps.confirmPasswordPlaceholder')"
          />
          <p v-if="confirmPassword && newPassword !== confirmPassword" class="text-xs text-red-600 dark:text-red-400">
            Las contraseñas no coinciden.
          </p>
        </div>

        <Button
          type="submit"
          :disabled="!resetToken || !isPasswordValid || newPassword !== confirmPassword"
          :loading="iamStore.isLoading"
          :label="iamStore.isLoading ? t('iam.resetting') : t('iam.resetPasswordBtn')"
          icon="pi pi-check"
          iconPos="right"
          fluid
        />
      </form>

      <!-- Footer Link -->
      <p class="text-center text-sm text-surface-500 dark:text-surface-400 pt-4 border-t border-surface-200 dark:border-surface-800">
        <router-link to="/iam/sign-in" class="font-semibold text-primary hover:underline inline-flex items-center gap-1.5">
          <i class="pi pi-arrow-left text-xs" />
          <span>{{ t('iam.signInLink') }}</span>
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

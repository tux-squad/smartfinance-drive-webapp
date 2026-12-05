<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import IamLayout from './iam-layout.vue'
import { useIamStore } from '../../application/iam.store'
import { PasswordRecoveryCommand } from '../../domain/password-recovery.command'

const { t } = useI18n()
const iamStore = useIamStore()
const username = ref('')

const isEmailValid = computed(() => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return emailRegex.test(username.value.trim())
})

onMounted(() => {
  iamStore.successMessage = null
  iamStore.error = null
})

const handlePasswordRecovery = async () => {
  if (!username.value || !isEmailValid.value) {
    iamStore.error = 'Por favor ingrese un correo electrónico válido.'
    return
  }
  const command = new PasswordRecoveryCommand({ username: username.value.trim() })
  await iamStore.requestPasswordRecovery(command)
}
</script>

<template>
  <IamLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="space-y-1.5">
        <h2 class="text-2xl font-bold tracking-tight text-surface-900 dark:text-surface-0">
          {{ t('iam.forgotPasswordTitle') }}
        </h2>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ t('iam.forgotPasswordSubtitle') }}
        </p>
      </div>

      <!-- Feedback Messages -->
      <Message v-if="iamStore.successMessage" severity="success" :closable="false">
        <span class="text-sm">{{ iamStore.successMessage }}</span>
      </Message>

      <Message v-if="iamStore.error" severity="error" :closable="true" @close="iamStore.error = null">
        <span class="text-sm">{{ iamStore.error }}</span>
      </Message>

      <!-- Recovery Form -->
      <form class="space-y-4" @submit.prevent="handlePasswordRecovery">
        <div class="space-y-1.5">
          <label for="recovery-username" class="block text-sm font-medium text-surface-700 dark:text-surface-200">
            {{ t('iam.email') }}
          </label>
          <IconField class="w-full">
            <InputIcon class="pi pi-envelope" />
            <InputText
              id="recovery-username"
              v-model="username"
              type="email"
              required
              autocomplete="email"
              fluid
              :invalid="Boolean(username && !isEmailValid)"
              :placeholder="t('iam.emailPlaceholder')"
            />
          </IconField>
        </div>

        <Button
          type="submit"
          :disabled="!username || !isEmailValid"
          :loading="iamStore.isLoading"
          :label="iamStore.isLoading ? t('iam.sending') : t('iam.sendRecoveryBtn')"
          icon="pi pi-send"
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

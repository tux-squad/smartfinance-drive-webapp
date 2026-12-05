import { useToast } from 'primevue/usetoast'
import { useI18n } from 'vue-i18n'

/**
 * Provides a standardized, i18n-aware wrapper around PrimeVue's ToastService
 * so every user action across views displays consistent pop-up feedback.
 */
export function useAppToast() {
  const toast = useToast()
  const { t } = useI18n()

  const success = (detail: string | null | undefined, summary?: string, life = 3500) => {
    if (!detail) return
    toast.add({
      severity: 'success',
      summary: summary ?? t('toast.successTitle'),
      detail,
      life
    })
  }

  const error = (detail: string | null | undefined, summary?: string, life = 5000) => {
    if (!detail) return
    toast.add({
      severity: 'error',
      summary: summary ?? t('toast.errorTitle'),
      detail,
      life
    })
  }

  const info = (detail: string | null | undefined, summary?: string, life = 3500) => {
    if (!detail) return
    toast.add({
      severity: 'info',
      summary: summary ?? t('toast.infoTitle'),
      detail,
      life
    })
  }

  const warn = (detail: string | null | undefined, summary?: string, life = 4000) => {
    if (!detail) return
    toast.add({
      severity: 'warn',
      summary: summary ?? t('toast.warnTitle'),
      detail,
      life
    })
  }

  return { success, error, info, warn }
}

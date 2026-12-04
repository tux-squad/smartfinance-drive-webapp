<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import LanguageSwitcher from '@/shared/presentation/components/language-switcher.vue'

defineProps<{
  wide?: boolean
}>()

const { t } = useI18n()
const currentYear = computed(() => new Date().getFullYear())
</script>

<template>
  <div class="min-h-screen w-full flex flex-col lg:flex-row bg-surface-0 dark:bg-surface-950 text-surface-900 dark:text-surface-100 font-sans antialiased">
    <!-- Left Brand Panel (Desktop) -->
    <aside class="hidden lg:flex lg:w-[44%] xl:w-[46%] flex-col justify-between bg-[#09152e] text-white p-10 xl:p-14 border-r border-white/10 relative overflow-hidden">
      <!-- Subtle architectural grid pattern -->
      <div
        class="absolute inset-0 opacity-[0.04] pointer-events-none"
        style="background-image: linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px); background-size: 48px 48px;"
      />

      <!-- Brand Header -->
      <div class="relative z-10">
        <router-link to="/vehicles" class="inline-flex items-center gap-3 group">
          <div class="w-10 h-10 rounded-xl bg-white/10 border border-white/15 p-1.5 flex items-center justify-center transition-colors group-hover:bg-white/15">
            <img src="/logo-white.svg" alt="SmartFinance Drive" class="w-full h-full object-contain" />
          </div>
          <div>
            <span class="text-lg font-bold tracking-tight block leading-none text-white">SmartFinance</span>
            <span class="text-[11px] font-semibold tracking-widest uppercase text-blue-300/90">Drive</span>
          </div>
        </router-link>
      </div>

      <!-- Core Value Proposition -->
      <div class="relative z-10 max-w-md space-y-6 my-auto">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/10 border border-white/15 text-blue-200 text-xs font-medium">
          <i class="pi pi-shield text-xs" />
          <span>{{ t('iam.heroTag') }}</span>
        </div>

        <h1 class="text-3xl xl:text-4xl font-bold tracking-tight leading-[1.15] text-white">
          {{ t('iam.heroTitle') }}
        </h1>

        <p class="text-sm xl:text-base text-slate-300 leading-relaxed">
          {{ t('iam.heroSubtitle') }}
        </p>

        <!-- Context-grounded trust indicators -->
        <div class="grid grid-cols-3 gap-3 pt-4 border-t border-white/10">
          <div class="space-y-1">
            <i class="pi pi-id-card text-blue-300 text-sm" />
            <p class="text-xs font-medium text-slate-200">{{ t('iam.trustReniec') }}</p>
          </div>
          <div class="space-y-1">
            <i class="pi pi-building text-blue-300 text-sm" />
            <p class="text-xs font-medium text-slate-200">{{ t('iam.trustSunat') }}</p>
          </div>
          <div class="space-y-1">
            <i class="pi pi-calculator text-blue-300 text-sm" />
            <p class="text-xs font-medium text-slate-200">{{ t('iam.trustCurrency') }}</p>
          </div>
        </div>
      </div>

      <!-- Panel Footer -->
      <div class="relative z-10 text-xs text-slate-400">
        SmartFinance Drive © {{ currentYear }} · {{ t('iam.footerRights') }}
      </div>
    </aside>

    <!-- Right Auth Workspace -->
    <main class="flex-1 flex flex-col justify-between min-h-screen px-5 py-6 sm:px-10 sm:py-8">
      <!-- Top Utility Bar -->
      <div class="flex items-center justify-between w-full max-w-md mx-auto lg:max-w-none">
        <router-link
          to="/vehicles"
          class="inline-flex items-center gap-2 text-xs font-medium text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100 transition-colors"
        >
          <i class="pi pi-car text-xs" />
          <span>{{ t('iam.backToHome') }}</span>
        </router-link>

        <LanguageSwitcher />
      </div>

      <!-- Centered Form Container -->
      <div
        class="w-full mx-auto my-auto py-8"
        :class="wide ? 'max-w-[520px]' : 'max-w-[400px]'"
      >
        <!-- Mobile Brand Header -->
        <div class="lg:hidden flex items-center gap-2.5 mb-8">
          <div class="w-9 h-9 rounded-lg bg-[#09152e] p-1.5 flex items-center justify-center">
            <img src="/logo-white.svg" alt="SmartFinance Drive" class="w-full h-full object-contain" />
          </div>
          <div>
            <span class="text-base font-bold text-surface-900 dark:text-surface-0 block leading-none">SmartFinance</span>
            <span class="text-[10px] font-semibold tracking-widest uppercase text-primary">Drive</span>
          </div>
        </div>

        <slot>
          <router-view />
        </slot>
      </div>

      <!-- Mobile / Right Footer -->
      <div class="text-center text-xs text-surface-400 dark:text-surface-500">
        <span class="lg:hidden">SmartFinance Drive © {{ currentYear }} · {{ t('iam.footerRights') }}</span>
      </div>
    </main>
  </div>
</template>

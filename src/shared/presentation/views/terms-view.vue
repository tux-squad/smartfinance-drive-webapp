<template>
  <div class="min-h-screen bg-surface-50 dark:bg-surface-950 py-10 px-4 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-4xl space-y-8">
      <!-- Top Bar -->
      <div class="flex items-center justify-between gap-4">
        <router-link
          to="/sign-up"
          class="inline-flex items-center gap-2 text-xs font-semibold text-surface-600 dark:text-surface-300 hover:text-primary transition-colors"
        >
          <i class="pi pi-arrow-left text-xs"></i>
          <span>{{ t('terms.backToApp') }}</span>
        </router-link>
        <LanguageSwitcher />
      </div>

      <!-- Hero Header -->
      <div class="rounded-3xl bg-[#09152e] p-8 sm:p-10 text-white shadow-sm relative overflow-hidden">
        <div class="relative z-10 space-y-3">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-blue-200 text-xs font-semibold">
            <i class="pi pi-file-check text-xs"></i>
            <span>{{ t('terms.badge') }}</span>
          </div>
          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {{ t('terms.title') }}
          </h1>
          <p class="text-xs sm:text-sm text-blue-100/80">
            {{ t('terms.lastUpdated') }}
          </p>
        </div>
      </div>

      <!-- Table of Contents -->
      <div class="rounded-3xl border border-surface-200 dark:border-surface-800 bg-surface-0 dark:bg-surface-900 p-6 sm:p-8 shadow-xs space-y-4">
        <h2 class="text-sm font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400">
          {{ t('terms.contentsTitle') }}
        </h2>
        <nav class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <a
            v-for="section in sections"
            :key="section.id"
            :href="`#${section.id}`"
            class="text-xs font-medium text-surface-700 dark:text-surface-300 hover:text-primary dark:hover:text-primary transition-colors py-1"
          >
            {{ section.title }}
          </a>
        </nav>
      </div>

      <!-- Terms Body -->
      <div class="rounded-3xl border border-surface-200 dark:border-surface-800 bg-surface-0 dark:bg-surface-900 p-6 sm:p-10 shadow-xs space-y-8">
        <p class="text-sm text-surface-600 dark:text-surface-300 leading-relaxed border-b border-surface-100 dark:border-surface-800 pb-6">
          {{ t('terms.intro') }}
        </p>

        <section
          v-for="section in sections"
          :id="section.id"
          :key="section.id"
          class="scroll-mt-8 space-y-3"
        >
          <h2 class="text-lg font-bold text-surface-900 dark:text-white">
            {{ section.title }}
          </h2>
          <p
            v-for="(paragraph, idx) in section.paragraphs"
            :key="idx"
            class="text-sm text-surface-600 dark:text-surface-300 leading-relaxed"
          >
            {{ paragraph }}
          </p>
          <ul
            v-if="section.bullets && section.bullets.length > 0"
            class="list-disc pl-5 space-y-1.5 text-sm text-surface-600 dark:text-surface-300"
          >
            <li v-for="(item, idx) in section.bullets" :key="idx" class="leading-relaxed">
              {{ item }}
            </li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import LanguageSwitcher from '@/shared/presentation/components/language-switcher.vue'

interface TermsSection {
  id: string
  title: string
  paragraphs: string[]
  bullets?: string[]
}

const { t, tm } = useI18n()

const sections = computed<TermsSection[]>(() => {
  const raw = tm('terms.sections')
  return Array.isArray(raw) ? (raw as TermsSection[]) : []
})
</script>

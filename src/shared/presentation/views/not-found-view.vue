<template>
  <div class="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
    <div class="w-20 h-20 bg-surface-100 dark:bg-surface-800 text-surface-400 rounded-full flex items-center justify-center text-4xl shadow-inner">
      <i class="pi pi-exclamation-triangle"></i>
    </div>
    <h1 class="text-4xl font-extrabold text-surface-900 dark:text-white tracking-tight">{{ t('notFound.title') }}</h1>
    <p class="text-surface-500 dark:text-surface-400 max-w-md">
      {{ t('notFound.description') }}
    </p>
    <router-link
      to="/home"
      class="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-900 hover:bg-blue-800 text-white rounded-xl font-medium text-sm shadow transition-colors"
    >
      <i class="pi pi-arrow-left text-xs"></i>
      <span>{{ t('notFound.goHome') }}</span>
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<style scoped>
</style>

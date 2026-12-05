<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { locale, availableLocales } = useI18n()

const activeIndex = computed(() => {
  const idx = availableLocales.indexOf(locale.value)
  return idx >= 0 ? idx : 0
})

const selectLocale = (lang: string) => {
  locale.value = lang
  localStorage.setItem('user_locale', lang)
}
</script>

<template>
  <div
    class="relative inline-grid grid-flow-col auto-cols-fr items-center bg-surface-100 dark:bg-surface-800 rounded-full p-1 border border-surface-200/80 dark:border-surface-700/80 select-none"
    role="group"
    aria-label="Language selector"
  >
    <!-- Sliding active pill -->
    <div
      aria-hidden="true"
      class="absolute top-1 bottom-1 left-1 rounded-full bg-primary shadow-xs transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none"
      :style="{
        width: `calc((100% - 0.5rem) / ${availableLocales.length})`,
        transform: `translateX(${activeIndex * 100}%)`
      }"
    />

    <button
      v-for="lang in availableLocales"
      :key="lang"
      type="button"
      @click="selectLocale(lang)"
      class="relative z-10 px-3 py-1 text-xs font-semibold rounded-full transition-colors duration-200 uppercase cursor-pointer"
      :class="
        locale === lang
          ? 'text-primary-contrast'
          : 'text-surface-600 dark:text-surface-300 hover:text-surface-900 dark:hover:text-surface-100'
      "
    >
      {{ lang }}
    </button>
  </div>
</template>

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import Tooltip from 'primevue/tooltip'
import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

import App from './App.vue'
import router from './router'
import i18n from './i18n'
import 'primeicons/primeicons.css'
import './assets/main.css'

const SmartFinancePreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#3b82f6',
      500: '#1d4ed8',
      600: '#1e40af',
      700: '#1e3a8a',
      800: '#132756',
      900: '#09152e',
      950: '#050c1b'
    }
  }
})

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(i18n)
app.directive('tooltip', Tooltip)
app.use(PrimeVue, {
  theme: {
    preset: SmartFinancePreset,
    options: {
      darkModeSelector: '.dark'
    }
  }
})
app.use(ToastService)

app.mount('#app')


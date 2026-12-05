<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Menu from 'primevue/menu'
import type { MenuItem } from 'primevue/menuitem'
import { useIamStore } from '@/iam/application/iam.store'
import { useProfilesStore } from '@/profiles/application/profiles.store'
import { useCatalogStore } from '@/catalog/application/catalog.store'
import { usePartnersStore } from '@/partners/application/partners.store'
import { useLayoutStore } from '@/shared/application/layout.store'
import LanguageSwitcher from './language-switcher.vue'
import AuthenticationSection from '@/iam/presentation/components/authentication-section.vue'

const $route = useRoute()
const router = useRouter()
const { t } = useI18n()
const iamStore = useIamStore()
const profilesStore = useProfilesStore()
const catalogStore = useCatalogStore()
const partnersStore = usePartnersStore()
const layoutStore = useLayoutStore()

const userMenuRef = ref<InstanceType<typeof Menu> | null>(null)

onMounted(() => {
  if (!iamStore.isAuthenticated) return
  if (iamStore.roles.includes('ROLE_DEALER') && !partnersStore.currentDealership) {
    partnersStore.fetchMyDealership().catch(() => {})
  } else if (iamStore.roles.includes('ROLE_FINANCIAL_INSTITUTION') && !partnersStore.myFinancialEntity) {
    partnersStore.fetchMyFinancialEntity().catch(() => {})
  } else if (
    !iamStore.roles.includes('ROLE_DEALER') &&
    !iamStore.roles.includes('ROLE_FINANCIAL_INSTITUTION') &&
    !profilesStore.currentProfile &&
    iamStore.currentUser?.id
  ) {
    profilesStore.fetchProfileByUserId(iamStore.currentUser.id).catch(() => {})
  }
})

const currentPanelTitle = computed(() => {
  const roles = iamStore.roles
  if (roles.includes('ROLE_ADMIN')) return t('header.adminPanel')
  if (roles.includes('ROLE_DEALER')) return t('header.dealerPanel')
  if (roles.includes('ROLE_FINANCIAL_INSTITUTION')) return t('header.bankPanel')
  return t('header.buyerPanel')
})

const currentSectionSubtitle = computed(() => {
  const path = $route.path
  if (path === '/user') return t('header.myProfile')
  if (path.startsWith('/reports/applications')) return t('header.applicationsReport')
  if (path === '/settings') return t('header.settings')
  if (path === '/consultation') return t('header.aiConsultation')
  if (path === '/concessionaries') return t('header.portalAllies')
  if (path === '/vehicles' || path === '/home') return t('header.portalAllies')

  const roles = iamStore.roles
  if (roles.includes('ROLE_ADMIN')) return t('header.adminSubtitle')
  if (roles.includes('ROLE_DEALER')) return t('header.dealerSubtitle')
  if (roles.includes('ROLE_FINANCIAL_INSTITUTION')) return t('header.bankSubtitle')
  return t('header.buyerSubtitle')
})

const breadcrumbTrail = computed<string[]>(() => {
  const panel = currentPanelTitle.value
  const path = $route.path

  if (path === '/dealer/inventory/new') {
    return [panel, t('header.breadcrumbs.inventory'), t('header.breadcrumbs.addVehicle')]
  }
  if (path === '/dealer/inventory') {
    return [panel, t('header.breadcrumbs.inventoryManagement')]
  }
  if (path.startsWith('/dealer/prospects/') && path !== '/dealer/prospects') {
    return [panel, t('header.breadcrumbs.prospects'), t('header.breadcrumbs.prospectDetail')]
  }
  if (path === '/dealer/prospects') {
    return [panel, t('header.breadcrumbs.prospects')]
  }
  if (path.startsWith('/dealer/settings')) {
    return [panel, t('header.breadcrumbs.settings'), t('header.breadcrumbs.appearance')]
  }
  if (path === '/billing') {
    return [panel, t('header.breadcrumbs.settings'), t('header.breadcrumbs.b2bMembership')]
  }
  if (path === '/home' && iamStore.roles.includes('ROLE_DEALER')) {
    return [panel, t('header.breadcrumbs.dashboard')]
  }
  if (path === '/vehicles/compare') {
    return [panel, t('header.breadcrumbs.compareVehicles')]
  }
  if (path.startsWith('/vehicles/') && path.endsWith('/pre-evaluation')) {
    const vehicleName = catalogStore.selectedVehicle
      ? `${catalogStore.selectedVehicle.brand} ${catalogStore.selectedVehicle.model} ${catalogStore.selectedVehicle.manufactureYear}`
      : t('header.breadcrumbs.vehicle')
    return [panel, vehicleName, t('header.breadcrumbs.preEvaluation')]
  }
  if (path.startsWith('/vehicles/') && path !== '/vehicles') {
    const vehicleName = catalogStore.selectedVehicle
      ? `${catalogStore.selectedVehicle.brand} ${catalogStore.selectedVehicle.model} ${catalogStore.selectedVehicle.manufactureYear}`
      : t('header.breadcrumbs.vehicleDetail')
    return [panel, t('header.breadcrumbs.searchVehicles'), vehicleName]
  }
  if (path.startsWith('/concessionaries/') && path !== '/concessionaries' && path !== '/concessionaries/entities') {
    const entity = partnersStore.financialEntities.find((e) => e.id === $route.params.id)
    const entityName = entity ? entity.name : t('header.breadcrumbs.partnerDealer')
    return [panel, t('header.breadcrumbs.alliesPortal'), entityName]
  }
  if (path === '/concessionaries') {
    return [panel, t('header.breadcrumbs.searchDealerships')]
  }
  if (path === '/vehicles' || path === '/home') {
    return [panel, t('header.breadcrumbs.generalCatalog')]
  }
  if (path === '/user') {
    if (iamStore.roles.includes('ROLE_DEALER')) return [panel, t('header.breadcrumbs.dealerProfile')]
    if (iamStore.roles.includes('ROLE_FINANCIAL_INSTITUTION')) return [panel, t('header.breadcrumbs.bankProfile')]
    return [panel, t('header.myProfile')]
  }
  if (path.startsWith('/reports/applications')) {
    return [panel, t('header.applicationsReport')]
  }
  if (path === '/settings') {
    return [panel, t('header.settings')]
  }
  if (path === '/consultation') {
    return [panel, t('header.aiConsultation')]
  }

  return [panel, currentSectionSubtitle.value]
})

const entityLogoUrl = computed(() => {
  if (iamStore.roles.includes('ROLE_DEALER')) {
    return partnersStore.currentDealership?.logoUrl || null
  }
  if (iamStore.roles.includes('ROLE_FINANCIAL_INSTITUTION')) {
    return partnersStore.myFinancialEntity?.logoUrl || null
  }
  return null
})

const userDisplayName = computed(() => {
  if (iamStore.roles.includes('ROLE_DEALER') && partnersStore.currentDealership?.name) {
    return partnersStore.currentDealership.name
  }
  if (iamStore.roles.includes('ROLE_FINANCIAL_INSTITUTION') && partnersStore.myFinancialEntity?.name) {
    return partnersStore.myFinancialEntity.name
  }
  if (profilesStore.currentProfile?.fullName) {
    return profilesStore.currentProfile.fullName
  }
  if (iamStore.username && iamStore.username !== 'Invitado') {
    const raw = iamStore.username.split('@')[0] || ''
    const name = raw.replace(/[._-]/g, ' ')
    if (name) {
      return name.charAt(0).toUpperCase() + name.slice(1)
    }
  }
  return iamStore.username || 'Usuario'
})

const userInitials = computed(() => {
  const parts = userDisplayName.value.trim().split(' ')
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase()
  }
  return userDisplayName.value.substring(0, 2).toUpperCase()
})

const userRoleSubtitle = computed(() => {
  const roles = iamStore.roles
  if (roles.includes('ROLE_ADMIN')) return t('header.adminRole')
  if (roles.includes('ROLE_DEALER')) return t('header.dealerRole')
  if (roles.includes('ROLE_FINANCIAL_INSTITUTION')) return t('header.bankRole')
  return t('header.userRole')
})

const userMenuItems = computed<MenuItem[]>(() => [
  {
    label: t('header.myProfile'),
    icon: 'pi pi-user',
    command: () => router.push('/user')
  },
  {
    label: t('header.settings'),
    icon: 'pi pi-cog',
    command: () => router.push('/settings')
  },
  {
    separator: true
  },
  {
    label: t('iam.signOut'),
    icon: 'pi pi-sign-out',
    command: async () => {
      await iamStore.signOut()
      router.push('/iam/sign-in')
    }
  }
])

const toggleUserMenu = (event: Event) => {
  userMenuRef.value?.toggle(event)
}
</script>

<template>
  <header class="sticky top-3 z-20 mx-3 sm:mx-4 lg:mx-6 mt-3 rounded-2xl bg-surface-0/95 dark:bg-surface-900/95 backdrop-blur-md border border-surface-200/80 dark:border-surface-800 shadow-xs transition-all duration-200">
    <div class="flex justify-between items-center px-3 sm:px-5 py-2.5 gap-3">
      <!-- Left side: Sidebar Toggles & Breadcrumbs -->
      <div class="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          @click="layoutStore.toggleMobile"
          class="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 active:scale-95 transition-all"
          aria-label="Menu"
        >
          <i class="pi pi-bars text-base" />
        </button>

        <router-link to="/vehicles" class="lg:hidden flex items-center gap-2 shrink-0">
          <img src="/logo.svg" alt="SmartFinance" class="h-6 w-auto object-contain dark:hidden" />
          <img src="/logo-white.svg" alt="SmartFinance" class="h-6 w-auto object-contain hidden dark:block" />
        </router-link>

        <button
          type="button"
          @click="layoutStore.toggleSlim"
          :aria-label="layoutStore.isSlim ? t('sidebar.expand') : t('sidebar.collapse')"
          v-tooltip.bottom="layoutStore.isSlim ? t('sidebar.expand') : t('sidebar.collapse')"
          class="hidden lg:flex items-center justify-center w-9 h-9 rounded-full text-surface-500 hover:text-surface-900 dark:text-surface-400 dark:hover:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-800 active:scale-95 transition-all cursor-pointer"
        >
          <i :class="['pi text-sm transition-transform duration-200', layoutStore.isSlim ? 'pi-align-left' : 'pi-align-justify']" />
        </button>

        <!-- Breadcrumbs -->
        <nav aria-label="Breadcrumb" class="hidden sm:flex items-center gap-2 text-xs md:text-sm min-w-0 truncate">
          <template v-for="(crumb, idx) in breadcrumbTrail" :key="idx">
            <i v-if="idx > 0" class="pi pi-chevron-right text-[10px] text-surface-400 dark:text-surface-600 shrink-0" />
            <span
              class="truncate"
              :class="
                idx === breadcrumbTrail.length - 1
                  ? 'text-primary font-semibold'
                  : 'text-surface-500 dark:text-surface-400 font-medium'
              "
            >
              {{ crumb }}
            </span>
          </template>
        </nav>
      </div>

      <!-- Right side: Tools Rail Toggle, Language Switcher, User Menu Pill -->
      <div class="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          @click="layoutStore.toggleContextRail"
          :aria-label="t('header.breadcrumbs.alliesPortal')"
          v-tooltip.bottom="t('header.breadcrumbs.alliesPortal')"
          class="flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 active:scale-95 cursor-pointer"
          :class="
            layoutStore.isContextRailOpen
              ? 'bg-primary/10 text-primary ring-1 ring-primary/30'
              : 'text-surface-500 hover:text-surface-900 dark:text-surface-400 dark:hover:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-800'
          "
        >
          <i class="pi pi-compass text-sm" />
        </button>

        <LanguageSwitcher />

        <!-- Authenticated User Pill with Dropdown Menu -->
        <template v-if="iamStore.isAuthenticated">
          <button
            type="button"
            @click="toggleUserMenu"
            class="flex items-center gap-2.5 pl-2.5 pr-1.5 py-1 rounded-full border border-surface-200/80 dark:border-surface-700/80 bg-surface-50/70 dark:bg-surface-800/50 hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200 active:scale-[0.98] cursor-pointer"
          >
            <div class="hidden sm:block text-right max-w-[160px] md:max-w-[220px] min-w-0">
              <div class="text-xs font-semibold text-surface-900 dark:text-surface-100 leading-tight truncate" :title="userDisplayName">
                {{ userDisplayName }}
              </div>
              <div class="text-[10px] text-surface-500 dark:text-surface-400 font-medium truncate">
                {{ userRoleSubtitle }}
              </div>
            </div>

            <div class="w-8 h-8 rounded-full bg-[#09152e] text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
              <img
                v-if="entityLogoUrl"
                :src="entityLogoUrl"
                :alt="userDisplayName"
                class="w-full h-full object-contain bg-white p-0.5"
              />
              <span v-else>{{ userInitials }}</span>
            </div>

            <i class="pi pi-chevron-down text-[10px] text-surface-400 pr-1 hidden sm:inline" />
          </button>

          <Menu ref="userMenuRef" :model="userMenuItems" :popup="true" />
        </template>

        <!-- Guest Actions -->
        <AuthenticationSection v-else />
      </div>
    </div>
  </header>
</template>

import { createRouter, createWebHistory, RouterView, type RouteRecordRaw } from 'vue-router'
import AppLayout from '@/shared/presentation/views/app-layout.vue'
import iamRoutes from '@/iam/presentation/iam-routes'
import profilesRoutes from '@/profiles/presentation/profiles-routes'
import catalogRoutes from '@/catalog/presentation/catalog-routes'
import partnersRoutes from '@/partners/presentation/partners-routes'
import financingRoutes from '@/financing/presentation/financing-routes'
import scoringRoutes from '@/scoring/presentation/scoring-routes'
import projectionsRoutes from '@/projections/presentation/projections-routes'
import { authenticationGuard } from '@/iam/infrastructure/authentication.guard'

const routes: Array<RouteRecordRaw> = [
  // Full-page standalone Authentication routes (outside AppLayout / sidebar)
  ...iamRoutes,

  // Public Legal & Policy pages
  {
    path: '/terms',
    name: 'terms',
    component: () => import('@/shared/presentation/views/terms-view.vue'),
    meta: { title: 'Términos y Condiciones', public: true }
  },

  // Main application routes wrapped in AppLayout (with Header & Sidebar)
  {
    path: '/',
    component: AppLayout,
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'home',
        component: () => import('@/shared/presentation/views/home-view.vue'),
        meta: { title: 'Inicio' }
      },
      {
        path: 'catalog',
        redirect: '/vehicles'
      },
      {
        path: 'admin/dashboard',
        redirect: '/settings'
      },
      {
        path: 'bank/dashboard',
        redirect: '/concessionaries'
      },
      {
        path: 'dealer/dashboard',
        redirect: '/dealer/inventory'
      },
      {
        path: 'agent/dashboard',
        redirect: '/dealer/prospects'
      },
      {
        path: 'user',
        children: profilesRoutes
      },
      {
        path: 'vehicles',
        children: catalogRoutes
      },
      {
        path: 'concessionaries',
        children: partnersRoutes
      },
      {
        path: 'simulations',
        children: financingRoutes
      },
      {
        path: 'scoring',
        children: scoringRoutes
      },
      {
        path: 'projections',
        children: projectionsRoutes
      },
      {
        path: 'reports',
        children: projectionsRoutes
      },
      {
        // AI Consultation is disabled until the backend endpoint is enabled
        path: 'consultation',
        redirect: '/home'
      },
      {
        path: 'reports/applications',
        name: 'buyer-applications',
        component: () => import('@/financing/presentation/views/buyer-applications-view.vue'),
        meta: { title: 'Reporte de Solicitudes' }
      },
      {
        path: 'settings',
        name: 'settings',
        component: () => import('@/shared/presentation/views/settings-view.vue'),
        meta: { title: 'Configuración' }
      },
      {
        path: 'billing',
        name: 'billing',
        component: () => import('@/billing/presentation/views/b2b-membership-view.vue'),
        meta: {
          title: 'Membresía B2B',
          roles: ['ROLE_DEALER', 'ROLE_FINANCIAL_INSTITUTION', 'ROLE_FINANCIAL_ANALYST', 'ROLE_ADMIN']
        }
      },
      {
        path: 'dealer/inventory',
        name: 'dealer-inventory',
        component: () => import('@/catalog/presentation/views/dealer-inventory-view.vue'),
        meta: { title: 'Gestión de Inventario', roles: ['ROLE_DEALER', 'ROLE_ADMIN'] }
      },
      {
        path: 'dealer/inventory/new',
        name: 'dealer-inventory-new',
        component: () => import('@/catalog/presentation/views/publish-vehicle-view.vue'),
        meta: { title: 'Publicar Nuevo Vehículo', roles: ['ROLE_DEALER', 'ROLE_ADMIN'] }
      },
      {
        path: 'dealer/inventory/:id/edit',
        name: 'dealer-inventory-edit',
        component: () => import('@/catalog/presentation/views/publish-vehicle-view.vue'),
        meta: { title: 'Editar Vehículo', roles: ['ROLE_DEALER', 'ROLE_ADMIN'] }
      },
      {
        path: 'dealer/prospects',
        name: 'dealer-prospects',
        component: () => import('@/financing/presentation/views/prospects-list-view.vue'),
        meta: { title: 'Prospectos de Concesionaria', roles: ['ROLE_DEALER', 'ROLE_ADMIN'] }
      },
      {
        path: 'dealer/prospects/:id',
        name: 'dealer-prospect-detail',
        component: () => import('@/financing/presentation/views/prospect-detail-view.vue'),
        meta: { title: 'Detalle del Prospecto', roles: ['ROLE_DEALER', 'ROLE_ADMIN'] }
      },
      {
        path: 'dealer/settings/appearance',
        name: 'dealer-settings-appearance',
        component: () => import('@/partners/presentation/views/store-appearance-view.vue'),
        meta: { title: 'Apariencia de la Tienda', roles: ['ROLE_DEALER', 'ROLE_ADMIN'] }
      }
    ]
  },

  // Fallback 404
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/shared/presentation/views/not-found-view.vue'),
    meta: { title: 'Página no encontrada', public: true }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach((to, from) => {
  const baseTitle = 'SmartFinance Drive Platform'
  document.title = to.meta.title ? `${baseTitle} - ${to.meta.title}` : baseTitle
  return authenticationGuard(to, from)
})

export default router

/**
 * router/index.ts
 *
 * Automatic routes for `./src/pages/*.vue`
 */

// Composables
import { createRouter, createWebHistory } from 'vue-router/auto'
import { setupLayouts } from 'virtual:generated-layouts'
import { routes } from 'vue-router/auto-routes'
import pinia from '@/stores'
import { useAuthStore } from '@/stores/auth'

const customRoutes = [
  {
    path: '/',
    redirect: '/planner',
  },
  ...routes,
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: setupLayouts(customRoutes),
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore(pinia)
  const isAdminRoute = (to.path === '/admin' || to.path.startsWith('/admin/')) && to.path !== '/admin/login'

  if (!isAdminRoute && to.path !== '/admin/login') return true

  try {
    await authStore.initialize()
  } catch (error) {
    console.error('Não foi possível validar a sessão do Supabase:', error)
  }

  if (to.path === '/admin/login') {
    if (authStore.isAdmin) return '/admin'
    return true
  }

  if (!authStore.isAdmin) {
    return {
      path: '/admin/login',
      query: { redirect: to.fullPath },
    }
  }

  return true
})

// Workaround for https://github.com/vitejs/vite/issues/11804
router.onError((err, to) => {
  if (err?.message?.includes?.('Failed to fetch dynamically imported module')) {
    if (!localStorage.getItem('vuetify:dynamic-reload')) {
      console.log('Reloading page to fix dynamic import error')
      localStorage.setItem('vuetify:dynamic-reload', 'true')
      location.assign(to.fullPath)
    } else {
      console.error('Dynamic import error, reloading page did not fix it', err)
    }
  } else {
    console.error(err)
  }
})

router.isReady().then(() => {
  localStorage.removeItem('vuetify:dynamic-reload')
})

export default router

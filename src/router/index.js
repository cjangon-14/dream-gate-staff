import { createRouter, createWebHistory } from 'vue-router'
import { useSession } from '@/composables/useSession'
import ArrivalsView from '@/views/ArrivalsView.vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: 'Sign in', public: true },
  },
  { path: '/', name: 'arrivals', component: ArrivalsView, meta: { title: 'Arrivals' } },
  {
    path: '/rides',
    name: 'rides',
    component: () => import('@/views/RidesView.vue'),
    meta: { title: 'Rides' },
  },
  {
    path: '/activity',
    name: 'activity',
    component: () => import('@/views/ActivityView.vue'),
    meta: { title: 'Activity' },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

// Only decides which screen to show. Dream Gate checks the session on every request.
router.beforeEach(async (to) => {
  const { session, load } = useSession()
  await load()
  if (!session.value && !to.meta.public)
    return { name: 'login', query: to.path === '/' ? {} : { next: to.fullPath } }
  if (session.value && to.name === 'login') return { name: 'arrivals' }
})

router.afterEach((to) => {
  document.title = `${to.meta.title} · Dream Gate Staff`
})

export default router

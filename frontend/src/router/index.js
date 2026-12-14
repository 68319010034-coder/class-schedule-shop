import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import MasterDataView from '../views/MasterDataView.vue'
import UsersView from '../views/UsersView.vue'

const routes = [
  { path: '/login', name: 'Login', component: LoginView },
  { path: '/', name: 'Dashboard', component: DashboardView, meta: { requiresAuth: true } },
  { path: '/master', name: 'MasterData', component: MasterDataView, meta: { requiresAuth: true, adminOnly: true } },
  { path: '/users', name: 'Users', component: UsersView, meta: { requiresAuth: true, adminOnly: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next('/login')
  } else if (to.meta.adminOnly && !auth.isAdminOrSuper) {
    next('/')
  } else {
    next()
  }
})

export default router

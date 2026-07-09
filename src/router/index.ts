import { createRouter, createWebHistory } from 'vue-router'

import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

import { useUserStore } from '@/stores/user'

const ProfilePage = () => import('@/views/profile/ProfilePage.vue')
const ListUsers = () => import('@/views/users/ListUsers.vue')
const MePage = () => import('@/views/users/MePage.vue')
const LoginPage = () => import('@/views/auth/LoginPage.vue')
const CheckInsListPage = () => import('@/views/checkIns/CheckInsListPage.vue')
const ListSubscriptions = () => import('@/views/subscriptions/ListSubscriptions.vue')
const AttendancePage = () => import('@/views/attendance/AttendancePage.vue')
const CheckOutsListPage = () => import('@/views/checkIns/CheckOutsListPage.vue')
const ListDeactivatedSubscriptions = () =>
  import('@/views/subscriptions/ListDeactivatedSubscriptions.vue')

// Configuration
NProgress.configure({ showSpinner: false, speed: 300 })

const routes = [
  // {
  //   path: '/',
  //   name: 'home',
  //   component: HomeView,
  // },
  // {
  //   path: '/about',
  //   name: 'about',
  //   // route level code-splitting
  //   // this generates a separate chunk (About.[hash].js) for this route
  //   // which is lazy-loaded when the route is visited.
  //   component: () => import('../views/templates-examples/AboutView.vue'),
  // },
  {
    path: '/',
    name: 'Profile',
    component: ProfilePage, // Loaded only when visiting /
    meta: { requiresAuth: true },
  },
  {
    path: '/attendance',
    name: 'Attendance',
    component: AttendancePage,
    meta: { requiresAuth: true },
  },
  {
    path: '/users',
    name: 'Users',
    component: ListUsers,
    meta: { requiresAuth: true },
  },
  {
    path: '/users/me',
    name: 'MePage',
    component: MePage,
    meta: { requiresAuth: true },
  },
  {
    path: '/auth/Login',
    name: 'Login',
    component: LoginPage,
    meta: { requiresAuth: false },
  },
  {
    path: '/checkIns',
    name: 'CheckIns',
    component: CheckInsListPage,
    meta: { requiresAuth: true },
  },
  {
    path: '/subscriptions',
    name: 'Subscriptions',
    component: ListSubscriptions,
    meta: { requiresAuth: true },
  },
  {
    path: '/subscriptions/deactivated',
    name: 'DeactivatedSubscriptions',
    component: ListDeactivatedSubscriptions,
    meta: { requiresAuth: true },
  },
  {
    path: '/checkOuts',
    name: 'CheckOuts',
    component: CheckOutsListPage,
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes,
})

router.beforeEach((to, from, next) => {
  // Start Progress Bar
  NProgress.start()

  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore?.isLoggedIn) {
    NProgress.done() // Stop bar if we are redirecting away
    return next({ name: 'Login' })
  }

  if (to.name === 'Login' && userStore?.isLoggedIn) {
    NProgress.done()
    return next({ name: 'Profile' })
  }

  if (userStore?.role === 'member' && to.path !== '/users/me' && to.name !== 'Login') {
    NProgress.done()
    return next({ name: 'MePage' })
  }

  next()
})

//STOP the bar when navigation finishes
router.afterEach(() => {
  NProgress.done()
})

export default router

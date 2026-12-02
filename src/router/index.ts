import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/home-page.vue')
  },
  {
    path: '/text-homepage',
    name: 'TextHomePage',
    component: () => import('@/views/text-homepage.vue')
  },
  {
    path: '/article/:id',
    name: 'TextRead',
    component: () => import('@/views/text-read.vue'),
    props: true
  },
  {
    path: '/classification/:category?',
    name: 'ClassificationPage',
    component: () => import('@/views/classification-page.vue'),
    props: true
  },
  {
    path: '/projects',
    name: 'ProjectsPage',
    component: () => import('@/views/projects-page.vue')
  },
  {
    path: '/projects/:id',
    name: 'ProjectDetail',
    component: () => import('@/views/project-detail-page.vue'),
    props: true
  },
  {
    path: '/projects/tdma-uav-mesh',
    name: 'TdmaProjectDetail',
    component: () => import('@/views/tdma-project-detail-page.vue')
  },
  {
    path: '/personal',
    name: 'PersonalHomepage',
    component: () => import('@/views/personal-homepage.vue')
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('@/views/reset-password.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

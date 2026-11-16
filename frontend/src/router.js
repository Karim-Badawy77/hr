import { createRouter, createWebHistory } from 'vue-router';
import { getSession } from './api/auth.js';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: () => import('./views/Login.vue') },
    { path: '/', redirect: '/employees' },
    { path: '/employees', component: () => import('./views/EmployeeDirectory.vue') },
    { path: '/employees/activity', component: () => import('./views/EmployeeActivity.vue') },
    { path: '/groups', component: () => import('./views/GroupList.vue') },
    { path: '/groups/:id', component: () => import('./views/GroupDetails.vue') },
    { path: '/employees/new', component: () => import('./views/EmployeeEditor.vue'), meta: { mode: 'create' } },
    { path: '/employees/:id/edit', component: () => import('./views/EmployeeEditor.vue'), meta: { mode: 'edit' } },
    { path: '/employees/:id', component: () => import('./views/EmployeeDetails.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/employees' },
  ],
});

router.beforeEach(async to => {
  if (to.path === '/login') return;
  try {
    await getSession();
  } catch (error) {
    return {
      path: '/login',
      query: { next: to.fullPath, ...(error.status === 401 ? {} : { unavailable: '1' }) },
      replace: true,
    };
  }
});

window.addEventListener('hr-session-ended', () => {
  const current = router.currentRoute.value;
  if (current.path !== '/login') router.replace({ path: '/login', query: { next: current.fullPath } });
});

export default router;

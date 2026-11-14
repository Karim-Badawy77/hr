import { createRouter, createWebHistory } from 'vue-router';
export default createRouter({
  history: createWebHistory(),
  routes: [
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

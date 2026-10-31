import { createRouter, createWebHistory } from 'vue-router';
export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/employees/new' },
    { path: '/employees/new', component: () => import('./views/EmployeeEditor.vue'), meta: { mode: 'create' } },
    { path: '/employees/:id/edit', component: () => import('./views/EmployeeEditor.vue'), meta: { mode: 'edit' } },
    { path: '/employees/:id', component: () => import('./views/EmployeeDetails.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/employees/new' },
  ],
});

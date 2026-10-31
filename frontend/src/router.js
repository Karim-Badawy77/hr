import { createRouter, createWebHistory } from 'vue-router';
import EmployeeEditor from './views/EmployeeEditor.vue';
import EmployeeDetails from './views/EmployeeDetails.vue';

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/employees/new' },
    { path: '/employees/new', component: EmployeeEditor, meta: { mode: 'create' } },
    { path: '/employees/:id/edit', component: EmployeeEditor, meta: { mode: 'edit' } },
    { path: '/employees/:id', component: EmployeeDetails },
    { path: '/:pathMatch(.*)*', redirect: '/employees/new' },
  ],
});

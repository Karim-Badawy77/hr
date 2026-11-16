import { createApp } from 'vue';
import App from './App.vue';
import router from './router.js';
import './style.css';
import './stage-two.css';
import './stage-three.css';

createApp(App).use(router).mount('#app');

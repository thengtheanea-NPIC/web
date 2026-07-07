
import 'bootstrap/dist/css/bootstrap.min.css'
import 'admin-lte/dist/css/adminlte.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'admin-lte/dist/js/adminlte.min.js';

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'
import { useUserStore } from '@/stores/user';
import { apiVerify } from '@/functions/api/auth';

const app = createApp(App)

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);
app.use(pinia);
app.use(router);

// 1. បង្កើត និងកំណត់ Router Guard ជាមុនសិន
const userStore = useUserStore();
router.beforeEach(async (to, from) => {
  const { guarded } = to.meta;
  if (guarded === undefined) { 
    return;
  }

  try {
    const token = userStore.getSanctumToken();
    const response = await apiVerify(token);
    const { data } = response;
    userStore.setState(data.user);
  } catch (error) {
    userStore.reset();
  }

  if (guarded && !userStore.isAuthenticated) { 
    return { name: 'auth.signin' };
  }
  if (!guarded && userStore.isAuthenticated) { 
    return { name: 'dashboard' };
  }
});

// 2. រុញការ Mount App មកនៅខាងក្រោមគេបង្អស់បែបនេះ!
app.mount('#app');
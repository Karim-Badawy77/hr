<script setup>
import { nextTick, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { login } from '../api/auth.js';

const route = useRoute();
const router = useRouter();
const username = ref('');
const password = ref('');
const shown = ref(false);
const busy = ref(false);
const error = ref(route.query.unavailable ? 'تعذر الاتصال بالنظام. حاول تسجيل الدخول مرة أخرى.' : '');
const errorMessage = ref(null);

async function submit() {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    await login(username.value, password.value);
    const target = route.query.next;
    const safeTarget = typeof target === 'string' && /^\/(?![/\\])/.test(target) &&
      router.resolve(target).path !== '/login';
    await router.replace(safeTarget ? target : '/employees');
  } catch (failure) {
    error.value = failure.status ? failure.message : 'تعذر الاتصال بالنظام. حاول مرة أخرى.';
    await nextTick();
    errorMessage.value?.focus();
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-panel" aria-labelledby="login-title">
      <div class="login-brand">
        <span class="brand-mark" aria-hidden="true">HR</span>
        <div><strong>سِجل</strong><br />إدارة الموارد البشرية</div>
      </div>
      <h1 id="login-title">تسجيل الدخول</h1>
      <form class="stage-three-form" @submit.prevent="submit">
        <label class="field">
          <span>اسم المستخدم</span>
          <input v-model.trim="username" name="username" autocomplete="username"
            autocapitalize="none" spellcheck="false" dir="auto" required />
        </label>
        <div class="password-field">
          <label class="field">
            <span>كلمة المرور</span>
            <input v-model="password" :type="shown ? 'text' : 'password'" name="password"
              autocomplete="current-password" dir="auto" required />
          </label>
          <button class="button secondary" type="button" @click="shown = !shown">
            {{ shown ? 'إخفاء' : 'إظهار' }}
          </button>
        </div>
        <p v-if="error" ref="errorMessage" class="alert error" role="alert" tabindex="-1">{{ error }}</p>
        <button class="button primary" type="submit" :disabled="busy">
          {{ busy ? 'جارٍ تسجيل الدخول…' : 'دخول' }}
        </button>
      </form>
    </section>
  </main>
</template>

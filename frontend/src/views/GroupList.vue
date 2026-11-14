<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { createGroup, getGroups } from '../api/directory.js';
import GroupFields from '../components/GroupFields.vue';

const router = useRouter();
const groups = ref([]);
const name = ref('');
const description = ref('');
const creating = ref(false);
const busy = ref(false);
const loading = ref(false);
const error = ref('');
const saveError = ref('');

async function load() {
  error.value = '';
  loading.value = true;
  try { groups.value = await getGroups(); }
  catch (failure) { error.value = failure.message; }
  finally { loading.value = false; }
}

async function save() {
  busy.value = true;
  saveError.value = '';
  try {
    const group = await createGroup({ name: name.value, description: description.value });
    await router.push('/groups/' + group._id);
  } catch (failure) { saveError.value = failure.message; }
  finally { busy.value = false; }
}

onMounted(load);
</script>

<template>
  <section class="page-wrap stage-page">
    <div class="page-heading">
      <h1>المجموعات</h1>
      <button class="button primary" :aria-expanded="creating" :disabled="busy" @click="creating = !creating">{{ creating ? 'إلغاء' : '＋ مجموعة جديدة' }}</button>
    </div>
    <div v-if="creating" class="stage-panel">
      <GroupFields v-model:name="name" v-model:description="description" :busy="busy" label="إنشاء المجموعة" @save="save" />
      <p v-if="saveError" role="alert">{{ saveError }}</p>
    </div>
    <p v-if="loading" role="status">جارٍ تحميل المجموعات…</p>
    <p v-else-if="error" role="alert">{{ error }} <button class="button" @click="load">إعادة المحاولة</button></p>
    <p v-else-if="!groups.length">لا توجد مجموعات بعد.</p>
    <div v-else class="stage-group-grid">
      <article v-for="group in groups" :key="group._id" class="stage-panel">
        <h2><RouterLink :to="'/groups/' + group._id">{{ group.name }}</RouterLink></h2>
        <p class="stage-description">{{ group.description }}</p>
        <span>عدد الموظفين {{ group.memberCount }}</span>
      </article>
    </div>
  </section>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { deleteGroup, editGroup, getGroup, removeMember } from '../api/directory.js';
import GroupFields from '../components/GroupFields.vue';
import ReportExport from '../components/ReportExport.vue';
import EmployeeRoster from '../components/EmployeeRoster.vue';

const route = useRoute();
const router = useRouter();
const group = ref(null);
const name = ref('');
const description = ref('');
const editing = ref(false);
const confirming = ref(false);
const loading = ref(false);
const busy = ref(false);
const error = ref('');
const saveError = ref('');

async function load() {
  const id = route.params.id;
  loading.value = true;
  error.value = '';
  try {
    const data = await getGroup(id);
    if (route.params.id !== id) return;
    group.value = data;
    name.value = data.name;
    description.value = data.description;
  } catch (failure) {
    if (route.params.id === id) error.value = failure.message;
  } finally {
    if (route.params.id === id) loading.value = false;
  }
}

async function change(action) {
  if (busy.value) return;
  busy.value = true;
  saveError.value = '';
  try { await action(route.params.id); }
  catch (failure) { saveError.value = failure.message; }
  finally { busy.value = false; }
}

const save = () => change(async id => {
  await editGroup(id, { name: name.value, description: description.value });
  editing.value = false;
  await load();
});
const remove = employeeId => change(async id => {
  await removeMember(id, employeeId);
  await load();
});
const discard = () => change(async id => {
  await deleteGroup(id);
  await router.push('/groups');
});

watch(() => route.params.id, id => {
  group.value = null;
  editing.value = false;
  confirming.value = false;
  saveError.value = '';
  if (id) load();
}, { immediate: true });
</script>

<template>
  <section class="page-wrap stage-page">
    <div class="page-heading">
      <h1>{{ group?.name || 'المجموعة' }}</h1>
      <RouterLink to="/groups" class="button">كل المجموعات</RouterLink>
    </div>
    <p v-if="loading" role="status">جارٍ تحميل المجموعة…</p>
    <p v-else-if="error" role="alert">{{ error }} <button class="button" @click="load">إعادة المحاولة</button></p>
    <template v-else-if="group">
      <p class="stage-description">{{ group.description }}</p>
      <div class="stage-actions">
        <RouterLink class="button primary" :to="{ path: '/employees', query: { group: group._id } }">＋ إضافة موظفين</RouterLink>
        <ReportExport scope="groups" :id="group._id" :heading="group.name" />
        <button class="button" :disabled="busy" :aria-expanded="editing" @click="editing = !editing">تعديل المجموعة</button>
        <button class="button" :disabled="busy" :aria-expanded="confirming" @click="confirming = !confirming">حذف المجموعة</button>
      </div>
      <section v-if="editing" class="stage-panel">
        <GroupFields v-model:name="name" v-model:description="description" :busy="busy" label="حفظ التعديلات" @save="save" />
      </section>
      <section v-if="confirming" class="stage-panel">
        <p>هل تريد حذف هذه المجموعة؟</p>
        <div class="stage-actions">
          <button class="button primary" :disabled="busy" @click="discard">تأكيد الحذف</button>
          <button class="button" :disabled="busy" @click="confirming = false">إلغاء</button>
        </div>
      </section>
      <p v-if="saveError" role="alert">{{ saveError }}</p>
      <p>عدد الموظفين {{ group.memberCount }}</p>
      <EmployeeRoster v-if="group.members.length" :items="group.members" removable :busy="busy" @remove="remove" />
      <p v-else>لا يوجد موظفون في المجموعة.</p>
    </template>
  </section>
</template>

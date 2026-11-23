<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { addMembers, createGroup, getDirectory, getDirectoryChoices, getGroups } from '../api/directory.js';
import EmployeeRoster from '../components/EmployeeRoster.vue';
import GroupFields from '../components/GroupFields.vue';
import RosterPagination from '../components/RosterPagination.vue';

const route = useRoute();
const router = useRouter();
const filters = {
  rank: 'الرتبة', governorate: 'المحافظة', college: 'الكلية', class: 'الدفعة', specialty: 'التخصص',
  highest_mil_qualification: 'اعلي تأهيل عسكري',
};
const flags = { arkan: 'أركان حرب', naserAcademy: 'أكاديمية ناصر', msc: 'ماجستير', phd: 'دكتوراه', travelBlock: 'حظر سفر' };
const sorts = { milId: 'الرقم العسكري', rank: 'الرتبة', name: 'الاسم', seniorityId: 'رقم الأقدمية', promotion: 'آخر ترقية' };
const search = ref('');
const choices = ref({});
const choicesError = ref('');
const result = ref(null);
const error = ref('');
const loading = ref(false);
const selected = ref([]);
const groups = ref([]);
const groupId = ref('');
const groupName = ref('');
const description = ref('');
const assigning = ref(false);
const busy = ref(false);
const assignmentError = ref('');
const assignmentMessage = ref('');
const hasSearched = ref(false);
const pendingSearch = ref(false);
const searchConfirmation = ref(null);
const choicesLoaded = ref(false);
const targetGroup = computed(() => typeof route.query.group === 'string' ? route.query.group : '');
const filterKeys = ['q', ...Object.keys(filters), ...Object.keys(flags)];
const chips = computed(() => filterKeys.flatMap(key => list(key).map(value => ({
  key, value,
  label: (filters[key] || flags[key] || 'بحث') + ' · ' + (flags[key] ? (value === 'true' ? 'نعم' : 'لا') : value),
}))));
let requestId = 0;

function list(key) {
  return [route.query[key]].flat().filter(value => typeof value === 'string' && value);
}

function update(key, value, clearSelection = false, requiresSearch = true) {
  const query = { ...route.query, [key]: value?.length ? value : undefined, page: undefined };
  if (clearSelection) selected.value = [];
  pendingSearch.value ||= requiresSearch;
  router.push({ query });
}

function submitSearch() {
  const hasFilters = filterKeys.some(key => key !== 'q' && list(key).some(value => value.trim()));
  if (!search.value.trim() && !hasFilters) {
    searchConfirmation.value.showModal();
    return;
  }
  runSearch();
}

function confirmSearch() {
  searchConfirmation.value.close();
  runSearch();
}

function runSearch() {
  hasSearched.value = true;
  pendingSearch.value = false;
  selected.value = [];
  assignmentMessage.value = '';
  const value = search.value.trim();
  if ((list('q')[0] || '') === value) {
    load();
    return;
  }
  update('q', value, true, false);
}

function clearFilters() {
  selected.value = [];
  pendingSearch.value = true;
  const query = { ...route.query };
  for (const key of [...filterKeys, 'page']) delete query[key];
  router.push({ query });
}

function toggleFilter(key, value) {
  if (key === 'q' || Object.hasOwn(flags, key)) {
    update(key, '', true);
    return;
  }
  const current = list(key);
  update(key, current.includes(value) ? current.filter(item => item !== value) : [...current, value], true);
}

function toggleEmployee(id) {
  selected.value = selected.value.includes(id) ? selected.value.filter(item => item !== id) : [...selected.value, id];
}

async function loadChoices() {
  if (choicesLoaded.value) return;
  choicesError.value = '';
  try {
    choices.value = await getDirectoryChoices();
    choicesLoaded.value = true;
  }
  catch (failure) { choicesError.value = failure.message; }
}

async function load() {
  if (!hasSearched.value) return;
  const id = ++requestId;
  loading.value = true;
  error.value = '';
  const { group, ...query } = route.query;
  try {
    const data = await getDirectory(query);
    if (id === requestId) result.value = data;
  } catch (failure) {
    if (id === requestId) error.value = failure.message;
  } finally {
    if (id === requestId) loading.value = false;
  }
}

async function openAssignment() {
  if (targetGroup.value) {
    await saveAssignment(targetGroup.value);
    return;
  }
  assigning.value = true;
  assignmentError.value = '';
  try { groups.value = await getGroups(); }
  catch (failure) { assignmentError.value = failure.message; }
}

async function saveAssignment(id) {
  if (busy.value || !selected.value.length) return;
  busy.value = true;
  assignmentError.value = '';
  try {
    if (id) await addMembers(id, selected.value);
    else await createGroup({ name: groupName.value, description: description.value, memberIds: selected.value });
    selected.value = [];
    assigning.value = false;
    assignmentMessage.value = 'تم حفظ أعضاء المجموعة';
    groupName.value = '';
    description.value = '';
    if (targetGroup.value) await router.push('/groups/' + id);
  } catch (failure) {
    assignmentError.value = failure.message;
  } finally { busy.value = false; }
}

onMounted(loadChoices);
onBeforeRouteLeave(() => { requestId++; });
watch(() => route.query, (query, previous) => {
  if (route.path !== '/employees') return;
  search.value = list('q')[0] || '';
  if (previous && [...filterKeys, 'group'].some(key => JSON.stringify(query[key]) !== JSON.stringify(previous[key]))) {
    selected.value = [];
    assignmentMessage.value = '';
  }
  if (hasSearched.value && !pendingSearch.value) load();
}, { immediate: true });
</script>

<template>
  <section class="page-wrap stage-page">
    <div class="page-heading">
      <h1>دليل الموظفين</h1>
      <RouterLink v-if="targetGroup" class="button" :to="'/groups/' + targetGroup">العودة إلى المجموعة</RouterLink>
      <RouterLink v-else class="button primary" to="/employees/new">＋ موظف جديد</RouterLink>
    </div>
    <form class="stage-actions" @submit.prevent="submitSearch">
      <label class="stage-search">بحث<input v-model="search" type="search" placeholder="الاسم، الرقم العسكري، أو رقم الأقدمية" /></label>
      <button class="button primary">بحث</button>
    </form>
    <dialog ref="searchConfirmation" class="report-dialog" role="alertdialog" aria-labelledby="unfiltered-search-warning">
      <p id="unfiltered-search-warning">لم يحدد تصفية للموظفين و لم يتم ادخال نص للبحث عنه! مصر علي البحث؟</p>
      <div class="stage-actions">
        <button type="button" class="button" autofocus @click="searchConfirmation.close()">إلغاء</button>
        <button type="button" class="button primary" @click="confirmSearch">متابعة</button>
      </div>
    </dialog>
    <details class="stage-panel">
      <summary @click="loadChoices">تصفية الموظفين</summary>
      <div class="stage-filters">
        <details v-for="(label, key) in filters" :key="key" class="stage-filter">
          <summary>{{ label }} <span v-if="list(key).length">({{ list(key).length }})</span></summary>
          <label v-for="option in choices[key]" :key="option" class="stage-check">
            <input type="checkbox" :checked="list(key).includes(String(option))" @change="toggleFilter(key, String(option))" /> {{ option }}
          </label>
          <span v-if="!choices[key]?.length">لا توجد خيارات</span>
        </details>
        <label v-for="(label, key) in flags" :key="key">{{ label }}
          <select :value="list(key)[0] || ''" @change="update(key, $event.target.value, true)">
            <option value="">الكل</option>
            <option value="true">{{ key === 'travelBlock' ? 'محظور' : 'نعم' }}</option>
            <option value="false">{{ key === 'travelBlock' ? 'غير محظور' : 'لا' }}</option>
          </select>
        </label>
      </div>
      <p v-if="choicesError" role="alert">{{ choicesError }} <button class="button" @click="loadChoices">إعادة المحاولة</button></p>
    </details>
    <div v-if="chips.length" class="stage-actions">
      <button v-for="chip in chips" :key="chip.key + chip.value" class="button" @click="toggleFilter(chip.key, chip.value)">{{ chip.label }} ×</button>
      <button class="button" @click="clearFilters">مسح الكل</button>
    </div>
    <div class="stage-actions">
      <label>الترتيب حسب
        <select :value="route.query.sort || 'milId'" @change="update('sort', $event.target.value, false, false)">
          <option v-for="(label, key) in sorts" :key="key" :value="key">{{ label }}</option>
        </select>
      </label>
      <label>اتجاه الترتيب
        <select :value="route.query.direction || (route.query.sort === 'rank' ? 'desc' : 'asc')" @change="update('direction', $event.target.value, false, false)">
          <option value="asc">تصاعدي</option><option value="desc">تنازلي</option>
        </select>
      </label>
      <span v-if="result && !loading && !error" aria-live="polite">{{ result.total }} نتيجة</span>
    </div>
    <div v-if="selected.length" class="stage-actions">
      <span>{{ selected.length }} موظف محدد</span>
      <button class="button" :disabled="busy" @click="selected = []; assigning = false">إلغاء التحديد</button>
      <button class="button primary" :disabled="busy" @click="openAssignment">إضافة المحددين إلى مجموعة</button>
    </div>
    <p v-if="assignmentMessage" role="status">{{ assignmentMessage }}</p>
    <p v-if="assignmentError" role="alert">{{ assignmentError }}</p>
    <section v-if="assigning && selected.length" class="stage-panel">
      <form v-if="groups.length" class="stage-actions" @submit.prevent="saveAssignment(groupId)">
        <label>مجموعة موجودة<select v-model="groupId" required><option value="">اختر مجموعة</option><option v-for="group in groups" :key="group._id" :value="group._id">{{ group.name }}</option></select></label>
        <button class="button" :disabled="busy || !groupId">إضافة إلى المجموعة</button>
      </form>
      <GroupFields v-model:name="groupName" v-model:description="description" :busy="busy" label="إنشاء مجموعة بالمحددين" @save="saveAssignment()" />
      <button class="button" :disabled="busy" @click="assigning = false">إلغاء</button>
    </section>
    <p v-if="loading" role="status">جارٍ تحميل الموظفين…</p>
    <p v-else-if="error" role="alert">{{ error }} <button class="button" @click="load">إعادة المحاولة</button></p>
    <p v-else-if="!hasSearched">يمكنك ترك البحث فارغًا لعرض جميع الموظفين المطابقين للفلاتر. اضغط بحث لعرض النتائج.</p>
    <template v-else-if="result">
      <EmployeeRoster v-if="result.items.length" :items="result.items" :selected="selected" @toggle="toggleEmployee" />
      <p v-else>لا يوجد موظفون مطابقون.</p>
      <RosterPagination :result="result" @page="page => router.push({ query: { ...route.query, page } })" />
    </template>
  </section>
</template>

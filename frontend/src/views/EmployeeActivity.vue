<script setup>
import { ref, watch } from 'vue';
import { getActivity } from '../api/directory.js';
import EmployeeRoster from '../components/EmployeeRoster.vue';
import RosterPagination from '../components/RosterPagination.vue';

const range = ref('day');
const types = ref(['created', 'modified']);
const from = ref('');
const to = ref('');
const result = ref(null);
const error = ref('');
const loading = ref(false);
let requestId = 0;

const cairo = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function cairoInstant(value) {
  const wallTime = Date.parse(value + 'Z');
  if (!Number.isFinite(wallTime)) return null;
  // Check the offsets around the requested time to account for Cairo's clock changes.
  const candidates = [-86400000, 0, 86400000].map(delta => {
    const sample = wallTime + delta;
    const local = Date.parse(cairo.format(sample).replace(' ', 'T') + 'Z');
    return wallTime - (local - sample);
  });
  const matches = candidates.filter(candidate => cairo.format(candidate).replace(' ', 'T') === value);
  return matches.length ? new Date(Math.min(...matches)).toISOString() : null;
}

async function load(page = 1) {
  const id = ++requestId;
  result.value = null;
  error.value = '';
  loading.value = false;
  if (!types.value.length) return;

  const query = { range: range.value, type: types.value, page };
  if (range.value === 'custom') {
    if (!from.value || !to.value) return;
    query.from = cairoInstant(from.value);
    query.to = cairoInstant(to.value);
    if (!query.from || !query.to || query.from >= query.to) {
      error.value = 'أدخل فترة صالحة بتوقيت القاهرة. يجب أن تكون النهاية بعد البداية.';
      return;
    }
  }
  loading.value = true;
  try {
    const data = await getActivity(query);
    if (id === requestId) result.value = data;
  } catch (failure) {
    if (id === requestId) error.value = failure.message;
  } finally {
    if (id === requestId) loading.value = false;
  }
}

watch([range, types, from, to], () => load(), { immediate: true });
</script>

<template>
  <section class="page-wrap stage-page">
    <div class="page-heading"><h1>نشاط الموظفين</h1></div>
    <div class="stage-panel stage-form">
      <div class="stage-actions">
        <label>الفترة
          <select v-model="range">
            <option value="day">آخر ٢٤ ساعة</option>
            <option value="week">آخر ٧ أيام</option>
            <option value="custom">فترة محددة</option>
          </select>
        </label>
        <label class="stage-check"><input v-model="types" type="checkbox" value="created" /> تم الإنشاء</label>
        <label class="stage-check"><input v-model="types" type="checkbox" value="modified" /> تم التعديل</label>
      </div>
      <div v-if="range === 'custom'" class="stage-actions">
        <label>من (بتوقيت القاهرة)<input v-model="from" type="datetime-local" /></label>
        <label>إلى (بتوقيت القاهرة)<input v-model="to" type="datetime-local" /></label>
      </div>
    </div>
    <p v-if="!types.length">اختر نوع نشاط واحدًا على الأقل.</p>
    <p v-else-if="loading" role="status">جارٍ تحميل النشاط…</p>
    <p v-else-if="error" role="alert">{{ error }} <button class="button" @click="load()">إعادة المحاولة</button></p>
    <p v-else-if="range === 'custom' && (!from || !to)">حدد بداية الفترة ونهايتها.</p>
    <template v-else-if="result">
      <p aria-live="polite">{{ result.total }} نتيجة</p>
      <EmployeeRoster v-if="result.items.length" :items="result.items" activity />
      <p v-else>لا يوجد نشاط مطابق في هذه الفترة.</p>
      <RosterPagination :result="result" @page="load" />
    </template>
  </section>
</template>

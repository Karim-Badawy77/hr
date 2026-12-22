<script setup>
import EmployeeCardPrint from "./EmployeeCardPrint.vue";
import { computed, watch, nextTick, ref } from 'vue';
import { request } from '../api/employees.js';

const props = defineProps({
  employee: Object,
  scope: { type: String, required: true },
  id: { type: String, required: true },
  heading: { type: String, required: true },
});

const dialog = ref(null);
const trigger = ref(null);
const fields = ref([]);
const columns = ref([]);
const title = ref('');
const format = ref('pdf');
const busy = ref(false);
const loading = ref(false);
const error = ref('');
const printData = ref(null);

const card = computed(() => props.scope === 'employees' && format.value === 'pdf');
watch(card, active => {
  error.value = '';
  if (!active && !fields.value.length && !loading.value) loadFields();
});

async function loadFields() {
  loading.value = true;
  error.value = '';
  try {
    const result = await request('/reports/fields');
    fields.value = result.fields;
    columns.value = result.defaults;
  } catch {
    error.value = 'تعذر تحميل حقول التقرير.';
  } finally {
    loading.value = false;
  }
}

function open() {
  title.value = props.heading.slice(0, 150);
  error.value = '';
  dialog.value.showModal();
  if (!card.value && !fields.value.length && !loading.value) loadFields();
}

function download(blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'hr-report.xlsx';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function submit() {
  if (busy.value || (!card.value && !columns.value.length)) return;
  busy.value = true;
  error.value = '';
  try {
    const selected = new Set(columns.value);
    const result = card.value ? props.employee : await request('/reports/' + props.scope + '/' + encodeURIComponent(props.id), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: title.value,
        columns: fields.value.filter(field => selected.has(field.id)).map(field => field.id),
        format: format.value,
      }),
      download: format.value === 'xlsx',
    });
    if (format.value === 'xlsx') {
      download(result);
      dialog.value.close();
    } else {
      printData.value = result;
      await nextTick();
      if (card.value) {
        const photo = document.querySelector('.employee-card img');
        await Promise.all([document.fonts.ready, photo?.decode().catch(() => photo.hidden = true)]);
      }
      dialog.value.close();
      window.addEventListener('afterprint', () => { printData.value = null; }, { once: true });
      window.print();
    }
  } catch (failure) {
    error.value = failure.status ? failure.message : 'تعذر إعداد التقرير. حاول مرة أخرى.';
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <button ref="trigger" class="button secondary" type="button" @click="open">تصدير تقرير</button>
  <Teleport to="body">
    <dialog ref="dialog" class="report-dialog" aria-labelledby="report-heading"
      @cancel="busy && $event.preventDefault()" @close="trigger?.focus()">
      <h2 id="report-heading">تصدير تقرير</h2>
      <form class="stage-three-form" @submit.prevent="submit">
        <label v-if="!card" class="field">
          <span>عنوان التقرير</span>
          <input v-model.trim="title" required maxlength="150" dir="auto" autofocus />
        </label>
        <label class="field">
          <span>صيغة التصدير</span>
          <select v-model="format" :disabled="busy">
            <option value="pdf">PDF</option>
            <option value="xlsx">Excel (.xlsx)</option>
          </select>
        </label>
        <p v-if="format === 'pdf'" class="report-hint">اختر «حفظ بتنسيق PDF» في نافذة الطباعة.</p>
        <p v-if="card" class="report-hint">كارت بيانات ضابط بالخدمة — A4 طولي</p>
        <p v-else-if="loading" role="status">جارٍ تحميل الحقول…</p>
        <fieldset v-if="!card && fields.length" class="report-fields" :disabled="busy">
          <legend>البيانات المراد تضمينها</legend>
          <div class="report-field-actions">
            <button class="button secondary" type="button" @click="columns = fields.map(field => field.id)">تحديد الكل</button>
            <button class="button secondary" type="button" @click="columns = []">إلغاء التحديد</button>
          </div>
          <div class="report-field-grid">
            <label v-for="field in fields" :key="field.id">
              <input v-model="columns" type="checkbox" :value="field.id" />
              {{ field.label }}
            </label>
          </div>
        </fieldset>
        <p v-if="error" class="alert error" role="alert">{{ error }}</p>
        <div class="report-field-actions">
          <button class="button primary" type="submit" :disabled="busy || (!card && !columns.length)">
            {{ busy ? 'جارٍ إعداد التقرير…' : format === 'pdf' ? 'فتح نافذة الطباعة' : 'تنزيل Excel' }}
          </button>
          <button v-if="!card && error && !fields.length" class="button secondary" type="button" @click="loadFields">إعادة المحاولة</button>
          <button class="button secondary" type="button" :disabled="busy" @click="dialog.close()">إلغاء</button>
        </div>
      </form>
    </dialog>
    <EmployeeCardPrint v-if="printData && card" :employee="printData" />
    <article v-else-if="printData" class="print-report print-group-report" dir="rtl" lang="ar">
      <h1>{{ printData.title }}</h1>
      <p v-if="!printData.rows.length">لا يوجد موظفون في المجموعة.</p>
      <table v-else>
        <thead>
          <tr>
            <th v-for="header in printData.headers" :key="header" scope="col">{{ header }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in printData.rows" :key="index">
            <td v-for="(value, column) in row" :key="column">{{ value }}</td>
          </tr>
        </tbody>
      </table>
    </article>
  </Teleport>
</template>

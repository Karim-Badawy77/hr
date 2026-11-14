<script setup>
defineProps({
  items: { type: Array, required: true },
  activity: Boolean,
  selected: Array,
  removable: Boolean,
  busy: Boolean,
});
defineEmits(['toggle', 'remove']);
const formatter = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' });
const format = value => value ? formatter.format(new Date(value)) : '—';
</script>

<template>
  <div class="stage-table-wrap" tabindex="0" role="region" aria-label="جدول الموظفين">
    <table class="stage-table">
      <thead><tr>
        <th v-if="selected">اختيار</th>
        <th>الرتبة</th><th>الاسم</th><th>الرقم العسكري</th><th>رقم الأقدمية</th>
        <th v-if="!activity">الدفعة</th><th v-if="!activity">التخصص</th>
        <th v-if="activity">تاريخ الإنشاء</th><th v-if="activity">آخر تعديل</th>
        <th v-if="removable">الإجراء</th>
      </tr></thead>
      <tbody>
        <tr v-for="employee in items" :key="employee._id">
          <td v-if="selected" class="stage-select-cell">
            <label class="stage-check">
              <input type="checkbox" :checked="selected.includes(employee._id)" :aria-label="'اختيار ' + employee.name" @change="$emit('toggle', employee._id)" />
            </label>
          </td>
          <td>{{ employee.rank }}</td>
          <td>
            <RouterLink
              :to="'/employees/' + employee._id"
              target="_blank"
              rel="noopener"
              :aria-label="'فتح ملف ' + employee.name + ' في علامة تبويب جديدة'"
            >{{ employee.name }}</RouterLink>
          </td>
          <td><bdi>{{ employee.milId }}</bdi></td>
          <td><bdi>{{ employee.seniorityId || '—' }}</bdi></td>
          <td v-if="!activity">{{ employee.qualifications?.class ?? '—' }}</td>
          <td v-if="!activity">{{ employee.qualifications?.specialty || '—' }}</td>
          <td v-if="activity">{{ format(employee.createdAt) }}</td>
          <td v-if="activity">{{ employee.updatedAt && employee.updatedAt > employee.createdAt ? format(employee.updatedAt) : '—' }}</td>
          <td v-if="removable"><button class="button" :disabled="busy" @click="$emit('remove', employee._id)">إزالة</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

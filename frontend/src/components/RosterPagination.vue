<script setup>
import { computed } from 'vue';
const props = defineProps({ result: { type: Object, required: true } });
defineEmits(['page']);
const pages = computed(() => Math.max(1, Math.ceil(props.result.total / props.result.pageSize)));
</script>

<template>
  <div v-if="pages > 1 || result.page > 1" class="stage-actions">
    <button class="button" :disabled="result.page <= 1" @click="$emit('page', Math.min(result.page - 1, pages))">السابق</button>
    <span>صفحة {{ result.page }} من {{ pages }}</span>
    <button class="button" :disabled="result.page >= pages" @click="$emit('page', result.page + 1)">التالي</button>
  </div>
</template>

<script setup>
defineProps({ busy: Boolean, label: { type: String, required: true } });
const name = defineModel('name', { type: String, required: true });
const description = defineModel('description', { type: String, required: true });
defineEmits(['save']);
</script>

<template>
  <form class="stage-form" @submit.prevent="$emit('save')">
    <label>اسم المجموعة<input v-model.trim="name" required :disabled="busy" /></label>
    <label>الوصف<textarea v-model.trim="description" required :disabled="busy" /></label>
    <button class="button primary" :disabled="busy || !name || !description">{{ label }}</button>
  </form>
</template>

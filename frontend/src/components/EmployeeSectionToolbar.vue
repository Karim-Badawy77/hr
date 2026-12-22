<script setup>
import { ref } from "vue";

const toolbar = ref(null);

function setSectionsOpen(open) {
    const sections = toolbar.value.parentElement.querySelectorAll(":scope > details.employee-section");
    for (const section of sections) section.open = open;
}
</script>

<template>
    <div ref="toolbar" class="employee-section-toolbar" role="group" aria-label="التحكم في أقسام الموظف">
        <button type="button" class="button secondary" @click="setSectionsOpen(true)">توسيع الكل</button>
        <button type="button" class="button secondary" @click="setSectionsOpen(false)">طي الكل</button>
    </div>
</template>

<style scoped>
.employee-section-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px 14px;
}
.employee-section-toolbar .button { min-height: 44px; }
</style>

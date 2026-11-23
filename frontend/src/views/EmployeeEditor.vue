<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import EmployeeForm from "../components/EmployeeForm.vue";
import {
    createEmployee,
    getEmployee,
    getMilitaryQualifications,
    getRanks,
    updateEmployee,
    uploadImage,
} from "../api/employees.js";

const route = useRoute();
const router = useRouter();
const isEdit = computed(() => route.meta.mode === "edit");
const employee = ref(null);
const ranks = ref([]);
const militaryQualifications = ref([]);
const loading = ref(true);
const saving = ref(false);
const error = ref("");

async function load() {
    loading.value = true;
    error.value = "";
    try {
        const [rankOptions, qualificationOptions, record] = await Promise.all([
            getRanks(),
            getMilitaryQualifications(),
            isEdit.value ? getEmployee(route.params.id) : {},
        ]);
        ranks.value = rankOptions;
        militaryQualifications.value = qualificationOptions;
        employee.value = record;
    } catch (e) {
        error.value = e.message;
    } finally {
        loading.value = false;
    }
}

async function save({ data, image }) {
    saving.value = true;
    error.value = "";
    try {
        const saved = isEdit.value
            ? await updateEmployee(route.params.id, data)
            : await createEmployee(data);
        if (image) {
            try {
                await uploadImage(saved._id, image);
            } catch (e) {
                error.value = `تم حفظ بيانات الموظف، لكن تعذر رفع الصورة: ${e.message}`;
                return;
            }
        }
        await router.push(`/employees/${saved._id}`);
    } catch (e) {
        error.value = e.message;
    } finally {
        saving.value = false;
    }
}

onMounted(load);
watch(() => route.fullPath, load);
</script>

<template>
    <section class="page-wrap">
        <div class="page-heading">
            <div>
                <div class="eyebrow">
                    <span class="eyebrow-line"></span>سجلات الأفراد
                </div>
                <h1>
                    {{ isEdit ? "تعديل بيانات الموظف" : "إضافة موظف جديد" }}
                </h1>
                <p>
                    {{
                        isEdit
                            ? "حدّث بيانات السجل الوظيفي والعسكري."
                            : "أدخل البيانات الأساسية لإنشاء سجل فرد جديد."
                    }}
                </p>
            </div>
            <div class="heading-code">
                <span class="code-label">نموذج رقم</span
                ><b>{{ isEdit ? "تحديث" : "٠٠١" }}</b>
            </div>
        </div>
        <div v-if="loading" class="loading-card">
            <span class="spinner"></span>جارٍ تحميل البيانات…
        </div>
        <div v-else-if="error && !employee" class="alert error">
            {{ error }}
            <RouterLink v-if="isEdit" to="/employees/new">إضافة سجل جديد</RouterLink>
            <button type="button" class="button" @click="load">إعادة المحاولة</button>
        </div>
        <EmployeeForm
            v-else
            :employee="employee || {}"
            :ranks="ranks"
            :military-qualifications="militaryQualifications"
            :saving="saving"
            :error="error"
            :is-edit="isEdit"
            @save="save"
        />
    </section>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import { deleteEmployee, getEmployee } from "../api/employees.js";

import ReportExport from "../components/ReportExport.vue";

const route = useRoute();
const router = useRouter();
const employee = ref(null);
const loading = ref(true);
const error = ref("");
const deleting = ref(false);
const deleted = ref(false);
const showConfirm = ref(false);
const dateFormat = new Intl.DateTimeFormat("ar-EG", { dateStyle: "long" });
function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.valueOf()) ? value : dateFormat.format(date);
}
function display(value) {
    return value === undefined || value === null || value === "" ? "—" : value;
}
async function load() {
    loading.value = true;
    try {
        employee.value = await getEmployee(route.params.id);
    } catch (e) {
        error.value = e.message;
    } finally {
        loading.value = false;
    }
}
async function removeEmployee() {
    deleting.value = true;
    try {
        await deleteEmployee(route.params.id);
        deleted.value = true;
        showConfirm.value = false;
    } catch (e) {
        error.value = e.message;
    } finally {
        deleting.value = false;
    }
}
onMounted(load);
</script>

<template>
    <section class="page-wrap">
        <div class="page-heading">
            <div>
                <div class="eyebrow">
                    <span class="eyebrow-line"></span>سجلات الأفراد
                </div>
                <h1>بيانات الموظف</h1>
                <p>عرض كامل للبيانات الشخصية والسجل الوظيفي.</p>
            </div>
            <RouterLink to="/employees/new" class="button primary"
                >＋ موظف جديد</RouterLink
            >
        </div>
        <div v-if="loading" class="loading-card">
            <span class="spinner"></span>جارٍ تحميل السجل…
        </div>
        <div v-else-if="deleted" class="empty-state">
            <div class="success-mark">✓</div>
            <h2>تم حذف سجل الموظف</h2>
            <p>تم إخفاء هذا السجل من النظام بنجاح.</p>
            <RouterLink to="/employees/new" class="button primary"
                >إضافة موظف جديد</RouterLink
            >
        </div>
        <div v-else-if="error" class="alert error">
            {{ error }} <RouterLink to="/employees/new">العودة</RouterLink>
        </div>
        <template v-else-if="employee">
            <div class="profile-card">
                <img
                    v-if="employee.image"
                    class="profile-photo"
                    :src="employee.image"
                    alt="صورة الموظف"
                />
                <div v-else class="profile-photo profile-placeholder">صورة</div>
                <div class="profile-info">
                    <span class="rank-chip">{{ employee.rank }}</span>
                    <h2>{{ employee.name }}</h2>
                    <div class="profile-meta">
                        <span
                            >الرقم العسكري
                            <b dir="rtl">{{ employee.milId }}</b></span
                        ><span
                            >رقم الأقدمية
                            <b>{{ display(employee.seniorityId) }}</b></span
                        >
                    </div>
                </div>

                <div class="profile-actions">
                    <ReportExport
                        scope="employees"
                        :id="employee._id"
                        :heading="employee.name"
                    />
                    <RouterLink
                        class="button secondary"
                        :to="`/employees/${employee._id}/edit`"
                        >✎ تعديل البيانات</RouterLink
                    ><button
                        class="button danger-outline"
                        @click="showConfirm = true"
                    >
                        ⌫ حذف السجل
                    </button>
                </div>
            </div>

            <div id="basics" class="details-section">
                <h3><span>٠١</span>البيانات الأساسية</h3>
                <div class="detail-grid">
                    <div>
                        <small>الاسم بالكامل</small><b>{{ employee.name }}</b>
                    </div>
                    <div class="rank-details">
                        <div>
                            <small>الرتبة</small><b>{{ employee.rank }}</b>
                        </div>
                        <div>
                            <small>التصنيف</small><b>{{ display(employee.type) }}</b>
                        </div>
                    </div>
                    <div>
                        <small>الرقم العسكري</small
                        ><b dir="rtl">{{ employee.milId }}</b>
                    </div>
                    <div>
                        <small>الرقم القومي</small
                        ><b dir="rtl">{{ display(employee.nationalId) }}</b>
                    </div>
                    <div>
                        <small>رقم الأقدمية</small
                        ><b>{{ display(employee.seniorityId) }}</b>
                    </div>
                    <div>
                        <small>الوحدة الحالية</small>
                        <b>{{ display(employee.current_unit) }}</b>
                    </div>
                    <div>
                        <small>تاريخ الميلاد</small
                        ><b>{{ formatDate(employee.dates?.birth) }}</b>
                    </div>
                    <div>
                        <small>تاريخ التعيين</small
                        ><b>{{ formatDate(employee.dates?.employment) }}</b>
                    </div>
                    <div>
                        <small>آخر ترقية</small
                        ><b>{{
                            formatDate(employee.dates?.latestPromotion)
                        }}</b>
                    </div>
                    <div>
                        <div>
                            <small>الطول </small
                            ><b
                                >{{ display(employee.height)
                                }}<template v-if="employee.height">
                                    سم</template
                                ></b
                            >
                        </div>
                        <div>
                            <small>الوزن </small
                            ><b
                                >{{ display(employee.weight)
                                }}<template v-if="employee.weight">
                                    كجم</template
                                ></b
                            >
                        </div>
                    </div>

                    <div class="detail-wide">
                        <small>أرقام الهاتف</small>
                        <div
                            v-if="employee.phones?.length"
                            class="phone-details"
                        >
                            <b
                                v-for="(phone, index) in employee.phones"
                                :key="`${phone}-${index}`"
                                dir="ltr"
                                >{{ phone }}</b
                            >
                        </div>
                        <b v-else>—</b>
                    </div>
                </div>
            </div>

            <div id="social" class="details-section">
                <h3><span>٠٢</span>الحالة الاجتماعية</h3>
                <div class="detail-grid">
                    <div>
                        <small>الحالة الاجتماعية</small
                        ><b>{{ display(employee.social?.maritalStatus) }}</b>
                    </div>
                    <div>
                        <small>الديانة</small
                        ><b>{{ display(employee.social?.religion) }}</b>
                    </div>
                    <div>
                        <small>الأبناء</small
                        ><b
                            >{{ employee.social?.offspring?.male || 0 }} ذكور ·
                            {{ employee.social?.offspring?.female || 0 }}
                            إناث</b
                        >
                    </div>
                    <div>
                        <small>المحافظة</small
                        ><b>{{ display(employee.social?.governorate) }}</b>
                    </div>
                    <div class="detail-wide">
                        <small>تفاصيل العنوان</small
                        ><b>{{ display(employee.social?.addressDetail) }}</b>
                    </div>
                </div>
            </div>

            <div id="qualifications" class="details-section">
                <h3><span>٠٣</span>المؤهلات والدورات</h3>
                <div class="detail-grid">
                    <div>
                        <small>اعلي تأهيل عسكري</small>
                        <b>{{ display(employee.qualifications?.highest_mil_qualification) }}</b>
                    </div>
                    <div>
                        <small>الدفعة</small
                        ><b>{{ display(employee.qualifications?.class) }}</b>
                    </div>
                    <div>
                        <small>الكلية</small
                        ><b>{{ display(employee.qualifications?.college) }}</b>
                    </div>
                    <div>
                        <small>التقدير</small
                        ><b>{{ display(employee.qualifications?.grade) }}</b>
                    </div>
                    <div>
                        <small>التخصص</small
                        ><b>{{
                            display(employee.qualifications?.specialty)
                        }}</b>
                    </div>
                    <div
                        v-for="key in ['arkan', 'naserAcademy', 'msc', 'phd']"
                        :key="key"
                    >
                        <small>{{
                            {
                                arkan: "أركان حرب",
                                naserAcademy: "أكاديمية ناصر",
                                msc: "ماجستير",
                                phd: "دكتوراه",
                            }[key]
                        }}</small
                        ><b>{{
                            employee.qualifications?.[key]
                                ? "حاصل عليها"
                                : "لا يوجد"
                        }}</b>
                    </div>
                </div>
                <div
                    v-for="group in ['military', 'civil']"
                    :key="group"
                    class="details-table"
                >
                    <h4>
                        {{
                            group === "military"
                                ? "الدورات العسكرية"
                                : "المؤهلات المدنية"
                        }}
                    </h4>
                    <p
                        v-if="!employee.qualifications?.[group]?.length"
                        class="muted"
                    >
                        لا توجد بيانات
                    </p>
                    <div
                        v-for="item in employee.qualifications?.[group]"
                        :key="item._id"
                        class="record-row"
                    >
                        <b>{{ item.name }}</b
                        ><span>{{ formatDate(item.achievedAt) }}</span
                        ><span>{{ display(item.grade) }}</span>
                    </div>
                </div>
            </div>

            <div id="reports" class="details-section">
                <h3><span>٠٤</span>تقارير الكفاءة</h3>
                <div
                    v-for="(list, label) in {
                        'تقارير الكفاءة': employee.reports,
                    }"
                    :key="label"
                    class="details-table"
                >
                    <h4>{{ label }}</h4>
                    <p v-if="!list?.length" class="muted">لا توجد بيانات</p>
                    <div
                        v-for="(item, i) in list"
                        :key="item._id || i"
                        class="record-row"
                    >
                        <b>{{ item.from + " – " + item.to }}</b
                        ><span
                            >المباشر: {{ display(item.direct) }} · المصدق:
                            {{ display(item.approved) }}</span
                        ><span>الدرجة: {{ display(item.degree) }}</span>
                    </div>
                </div>
            </div>

            <div id="career" class="details-section">
                <h3><span>٠٥</span>السجل الوظيفي والتقييمات</h3>
                <div
                    v-for="(list, label) in {
                        'اختبارات الترقية':
                            employee.qualifications?.promotionEvaluation,
                        'اختبارات اللغات':
                            employee.qualifications?.languageEvaluation,
                    }"
                    :key="label"
                    class="details-table"
                >
                    <h4>{{ label }}</h4>
                    <p v-if="!list?.length" class="muted">لا توجد بيانات</p>
                    <div
                        v-for="(item, i) in list"
                        :key="item._id || i"
                        class="record-row"
                    >
                        <b>{{
                            item.name ||
                            item.lang ||
                            item.position ||
                            item.from + " – " + item.to
                        }}</b
                        ><span>{{ formatDate(item.date || item.startAt) }}</span
                        ><span>{{ display(item.grade || item.degree) }}</span>
                    </div>
                </div>
            </div>

            <div id="positions" class="details-section">
                <h3><span>٠٦</span>الوظائف السابقة</h3>
                <div class="details-table">
                    <h4>الوظائف السابقة</h4>
                    <p v-if="!employee.previousPositions?.length" class="muted">
                        لا توجد بيانات
                    </p>
                    <div
                        v-for="item in employee.previousPositions"
                        :key="item._id"
                        class="record-row"
                    >
                        <b>{{ item.position }}</b
                        ><span>{{ formatDate(item.startAt) }}</span
                        ><span></span>
                    </div>
                </div>
            </div>

            <div id="missions" class="details-section">
                <h3><span>٠٧</span>المأموريات والبعثات والانتدابات</h3>
                <p v-if="employee.travelBlock">
                    حظر سفر
                    <span v-if="employee.travelUnlock"> · تاريخ رفع الحظر بعد آخر وصول مسجل: {{ formatDate(employee.travelUnlock) }}</span>
                </p>
                <div class="details-table">
                    <h4>بعثات ومأموريات</h4>
                    <p v-if="!employee.travel?.length" class="muted">
                        لا توجد بيانات
                    </p>
                    <div
                        v-for="item in employee.travel"
                        :key="item._id"
                        class="record-row"
                    >
                        <b>{{ item.country }} · {{ item.cause }}</b
                        ><span>{{ formatDate(item.from) }}</span
                        ><span>{{ formatDate(item.to) }}</span>
                    </div>
                </div>
            </div>

            <div id="penalties" class="details-section">
                <h3><span>٠٨</span>الجزاءات</h3>
                <div class="details-table">
                    <h4>الجزاءات والمحاكمات</h4>
                    <p v-if="!employee.penalties?.length" class="muted">
                        لا توجد بيانات
                    </p>
                    <div
                        v-for="item in employee.penalties"
                        :key="item._id"
                        class="record-row"
                    >
                        <b>{{ item.penalty }}</b
                        ><span>{{ formatDate(item.date) }}</span
                        ><span></span>
                    </div>
                </div>
            </div>

            <div id="additional" class="details-section">
                <h3><span>٠٩</span>بيانات إضافية</h3>
                <div class="detail-grid">
                    <div>
                        <small>الوصف الطبي</small
                        ><b>{{ display(employee.health?.description) }}</b>
                    </div>
                    <div>
                        <small>الحالة الطبية</small
                        ><b>{{ display(employee.health?.status) }}</b>
                    </div>
                </div>
                <div v-if="employee.notes?.length" class="details-table">
                    <h4>ملاحظات</h4>
                    <ul class="notes-list">
                        <li v-for="(note, i) in employee.notes" :key="i">
                            {{ note }}
                        </li>
                    </ul>
                </div>
            </div>
        </template>
        <div
            v-if="showConfirm"
            class="modal-backdrop"
            @click.self="showConfirm = false"
        >
            <div class="confirm-modal">
                <span class="modal-icon">!</span>
                <h2>حذف سجل الموظف؟</h2>
                <p>
                    سيتم إخفاء السجل من النظام مع الاحتفاظ به في قاعدة البيانات.
                </p>
                <div>
                    <button
                        class="button secondary"
                        @click="showConfirm = false"
                    >
                        إلغاء</button
                    ><button
                        class="button danger"
                        :disabled="deleting"
                        @click="removeEmployee"
                    >
                        {{ deleting ? "جارٍ الحذف…" : "تأكيد الحذف" }}
                    </button>
                </div>
            </div>
        </div>
    </section>
</template>

<style scoped>
.detail-grid > .rank-details {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

.rank-details > div {
    display: flex;
    flex-direction: column;
    gap: 5px;
}
</style>

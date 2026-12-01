<script setup>
import { computed, ref, watch } from "vue";

const governorates = [
    "القاهرة",
    "الإسكندرية",
    "البحيرة",
    "الدقهلية",
    "الشرقية",
    "القليوبية",
    "الغربية",
    "المنوفية",
    "كفر الشيخ",
    "دمياط",
    "بورسعيد",
    "الإسماعيلية",
    "السويس",
    "الجيزة",
    "الفيوم",
    "بني سويف",
    "المنيا",
    "أسيوط",
    "سوهاج",
    "قنا",
    "الأقصر",
    "أسوان",
    "الوادي الجديد",
    "مطروح",
    "شمال سيناء",
    "جنوب سيناء",
    "البحر الأحمر",
];
const colleges = [
    "الكلية الفنية العسكرية",
    "الكلية الحربية",
    "الكلية العسكرية التكنولوجية",
    "جامعي",
    "كلية الضباط الاحتياط",
];
const qualificationGrades = ["ممتاز", "جيد جدًا", "جيد", "مقبول"];

const props = defineProps({
    employee: { type: Object, default: () => ({}) },
    ranks: { type: Array, default: () => [] },
    militaryQualifications: { type: Array, required: true },
    saving: Boolean,
    error: { type: String, default: "" },
    isEdit: Boolean,
});
const emit = defineEmits(["save"]);
const form = ref({});
const imageFile = ref(null);
const imagePreview = ref("");
const imageInput = ref(null);

function blank() {
    return {
        rank: "",
        current_unit: "",
        name: "",
        milId: "",
        seniorityId: "",
        nationalId: "",
        dates: { birth: "", employment: "", latestPromotion: "" },
        height: "",
        weight: "",
        phones: [""],
        social: {
            maritalStatus: "",
            religion: "",
            offspring: { male: 0, female: 0 },
            addressDetail: "",
            governorate: "",
        },
        qualifications: {
            highest_mil_qualification: props.militaryQualifications[0],
            class: "",
            college: "",
            grade: "",
            specialty: "",
            military: [],
            civil: [],
            arkan: false,
            naserAcademy: false,
            msc: false,
            phd: false,
            promotionEvaluation: [],
            languageEvaluation: [],
        },
        reports: [],
        travel: [],
        previousPositions: [],
        penalties: [],
        health: { description: "", status: "" },
        notes: [""],
    };
}
function toInput(value) {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.valueOf())
        ? String(value).slice(0, 10)
        : date.toISOString().slice(0, 10);
}
function toMonthInput(value) {
    if (!value) return "";
    const text = String(value);
    if (/^\d{4}-\d{2}$/.test(text)) return text;
    const legacyMonth = /^(\d{1,2})\/(\d{4})$/.exec(text);
    return legacyMonth
        ? `${legacyMonth[2]}-${legacyMonth[1].padStart(2, "0")}`
        : "";
}
function fromMonthInput(value) {
    return value ? `${value.slice(5, 7)}/${value.slice(0, 4)}` : "";
}
function mergeEmployee(source = {}) {
    const model = blank();
    Object.assign(model, source);
    model.type = source.type ?? (props.isEdit ? "" : "عامل");
    model.current_unit = source.current_unit ?? "";
    model.dates = { ...blank().dates, ...source.dates };
    for (const key of Object.keys(model.dates))
        model.dates[key] = toInput(model.dates[key]);
    model.phones = source.phones?.length ? [...source.phones] : [""];
    model.social = {
        ...blank().social,
        ...source.social,
        offspring: { ...blank().social.offspring, ...source.social?.offspring },
    };
    delete model.social.address;
    model.qualifications = {
        ...blank().qualifications,
        ...source.qualifications,
    };
    for (const group of ["military", "civil"])
        model.qualifications[group] = (
            source.qualifications?.[group] || []
        ).map((item) => ({ ...item, achievedAt: toInput(item.achievedAt) }));
    model.qualifications.promotionEvaluation = (
        source.qualifications?.promotionEvaluation || []
    ).map((x) => ({ ...x, date: toInput(x.date) }));
    model.reports = (source.reports || []).map((report) => ({
        ...report,
        from: toMonthInput(report.from),
        to: toMonthInput(report.to),
    }));
    model.travel = (source.travel || []).map((x) => ({
        ...x,
        from: toInput(x.from),
        to: toInput(x.to),
    }));
    model.previousPositions = (source.previousPositions || []).map((x) => ({
        ...x,
        startAt: toInput(x.startAt),
    }));
    model.penalties = (source.penalties || []).map((x) => ({
        ...x,
        date: toInput(x.date),
    }));
    model.health = { ...blank().health, ...source.health };
    model.notes = source.notes?.length ? [...source.notes] : [""];
    imagePreview.value = source.image || "";
    imageFile.value = null;
    return model;
}
watch(
    () => props.employee,
    (source) => {
        form.value = mergeEmployee(source);
    },
    { immediate: true },
);

const visibleImage = computed(() => imagePreview.value);
function getList(group) {
    return group.split(".").reduce((value, key) => value[key], form.value);
}
function add(group, seed) {
    getList(group).push({ ...seed });
}
function remove(group, index) {
    getList(group).splice(index, 1);
}
function removePhone(index) {
    form.value.phones.splice(index, 1);
    if (!form.value.phones.length) form.value.phones.push("");
}
function addCourse(group) {
    add(`qualifications.${group}`, { name: "", achievedAt: "", grade: "" });
}
function fileChanged(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    imageFile.value = file;
    imagePreview.value = URL.createObjectURL(file);
}
function cleanDate(value) {
    return value || null;
}
function goToSection(event, sectionId) {
    event.preventDefault();
    document.getElementById(sectionId)?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        block: "start",
    });
}
function submit() {
    // Vue may expose nested form values through proxies. Copy the plain form
    // data through JSON before normalizing it for the API request.
    const data = JSON.parse(JSON.stringify(form.value));
    delete data.travelUnlock;
    delete data.travelBlock;
    data.dates = Object.fromEntries(
        Object.entries(data.dates).map(([key, value]) => [
            key,
            cleanDate(value),
        ]),
    );
    data.phones = data.phones.map((x) => x.trim()).filter(Boolean);
    data.notes = data.notes.map((x) => x.trim()).filter(Boolean);
    for (const group of ["military", "civil"])
        data.qualifications[group] = data.qualifications[group]
            .filter((x) => x.name?.trim())
            .map((x) => ({ ...x, achievedAt: cleanDate(x.achievedAt) }));
    data.qualifications.promotionEvaluation =
        data.qualifications.promotionEvaluation
            .filter((x) => x.name?.trim())
            .map((x) => ({ ...x, date: cleanDate(x.date) }));
    data.qualifications.languageEvaluation =
        data.qualifications.languageEvaluation.filter((x) => x.lang?.trim());
    data.reports = data.reports
        .filter((x) => x.from || x.to)
        .map((x) => ({
            ...x,
            from: fromMonthInput(x.from),
            to: fromMonthInput(x.to),
        }));
    data.travel = data.travel
        .filter((x) => x.country?.trim())
        .map((x) => ({ ...x, from: cleanDate(x.from), to: cleanDate(x.to) }));
    data.previousPositions = data.previousPositions
        .filter((x) => x.position?.trim())
        .map((x) => ({ ...x, startAt: cleanDate(x.startAt) }));
    data.penalties = data.penalties
        .filter((x) => x.penalty?.trim())
        .map((x) => ({ ...x, date: cleanDate(x.date) }));
    if (data.height === "") data.height = undefined;
    else data.height = Number(data.height);
    if (data.weight === "") data.weight = undefined;
    else data.weight = Number(data.weight);
    data.social.offspring.male = Number(data.social.offspring.male || 0);
    data.social.offspring.female = Number(data.social.offspring.female || 0);
    emit("save", { data, image: imageFile.value });
}
</script>

<template>
    <div class="form-layout">
        <nav class="form-rail" aria-label="أقسام نموذج الموظف">
            <p>أقسام النموذج</p>
            <a href="#basics" @click="goToSection($event, 'basics')"
                ><i>١</i>البيانات الأساسية</a
            >
            <a href="#social" @click="goToSection($event, 'social')"
                ><i>٢</i>الحالة الاجتماعية</a
            >
            <a
                href="#qualifications"
                @click="goToSection($event, 'qualifications')"
                ><i>٣</i>المؤهلات والدورات</a
            >
            <a href="#reports" @click="goToSection($event, 'reports')"
                ><i>٤</i>التقارير</a
            >
            <a href="#career" @click="goToSection($event, 'career')"
                ><i>٥</i>السجل الوظيفي</a
            >
            <a href="#positions" @click="goToSection($event, 'positions')"
                ><i>٦</i>الوظائف السابقة
            </a>
            <a href="#missions" @click="goToSection($event, 'missions')"
                ><i>٧</i>المأموريات
            </a>
            <a href="#penalties" @click="goToSection($event, 'penalties')"
                ><i>٨</i>الجزاءات
            </a>
            <a href="#additional" @click="goToSection($event, 'additional')"
                ><i>٩</i>بيانات إضافية</a
            >

            <div class="rail-hint">
                <b>ملاحظة</b
                ><span
                    >يمكنك حفظ البيانات الأساسية أولاً ثم استكمال السجل
                    لاحقاً.</span
                >
            </div>
        </nav>

        <form class="employee-form" @submit.prevent="submit">
            <div v-if="error" class="alert error">{{ error }}</div>

            <section id="basics" class="form-section">
                <div class="section-head">
                    <span class="section-number">٠١</span>
                    <div>
                        <h2>البيانات الأساسية</h2>
                        <p>المعلومات الشخصية والبيانات العسكرية</p>
                    </div>
                </div>
                <div class="identity-layout">
                    <div class="photo-box" @click="imageInput?.click()">
                        <img
                            v-if="visibleImage"
                            :src="visibleImage"
                            alt="صورة الموظف"
                        />
                        <template v-else
                            ><span class="photo-icon">▧</span><b>صورة الموظف</b
                            ><small>اضغط لإضافة صورة</small></template
                        >
                        <span v-if="visibleImage" class="photo-edit"
                            >تغيير الصورة</span
                        >
                        <input
                            ref="imageInput"
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            hidden
                            @change="fileChanged"
                        />
                    </div>
                    <div class="field-grid">
                        <label class="field"
                            ><span>الاسم بالكامل <i>*</i></span
                            ><input
                                v-model.trim="form.name"
                                required
                                placeholder="الاسم رباعي كما هو بالبطاقة"
                        /></label>
                        <div class="rank-fields">
                            <label class="field">
                                <span>الرتبة العسكرية <i>*</i></span>
                                <select v-model="form.rank" required>
                                    <option value="" disabled>اختر الرتبة</option>
                                    <option
                                        v-for="rank in ranks"
                                        :key="rank.label"
                                        :value="rank.label"
                                    >
                                        {{ rank.label }}
                                    </option>
                                </select>
                            </label>
                            <label class="field">
                                <span>التصنيف</span>
                                <select v-model="form.type">
                                    <option value="">اختر التصنيف</option>
                                    <option value="عامل">عامل</option>
                                    <option value="فني">فني</option>
                                </select>
                            </label>
                        </div>
                        <label class="field"
                            ><span>الرقم العسكري <i>*</i></span
                            ><input
                                v-model.trim="form.milId"
                                required
                                placeholder="مثال: 180152"
                                dir="rtl"
                        /></label>
                        <label class="field"
                            ><span>رقم الأقدمية</span
                            ><input
                                v-model.trim="form.seniorityId"
                                placeholder="رقم الأقدمية"
                        /></label>
                        <label class="field"
                            ><span>الرقم القومي</span
                            ><input
                                v-model.trim="form.nationalId"
                                placeholder="١٤ رقمًا"
                                inputmode="numeric"
                                maxlength="14"
                                dir="rtl"
                        /></label>
                        <label class="field">
                            <span>الوحدة الحالية</span>
                            <input v-model.trim="form.current_unit" />
                        </label>
                        <div class="phone-list">
                            <div class="repeat-title">
                                <span>أرقام الهاتف</span>
                                <button
                                    class="phone-add-button"
                                    type="button"
                                    @click="form.phones.push('')"
                                >
                                    <span aria-hidden="true">＋</span> إضافة رقم
                                </button>
                            </div>
                            <div
                                v-for="(phone, index) in form.phones"
                                :key="index"
                                class="phone-row"
                            >
                                <label class="field">
                                    <span
                                        >رقم الهاتف <b>{{ index + 1 }}</b></span
                                    >
                                    <input
                                        v-model.trim="form.phones[index]"
                                        :placeholder="
                                            index === 0
                                                ? '01xxxxxxxxx'
                                                : 'أدخل رقم الهاتف'
                                        "
                                        dir="ltr"
                                        type="tel"
                                    />
                                </label>
                                <button
                                    class="phone-remove-button"
                                    type="button"
                                    :aria-label="`حذف رقم الهاتف ${index + 1}`"
                                    @click="removePhone(index)"
                                >
                                    <span aria-hidden="true">×</span>
                                </button>
                            </div>
                        </div>
                        <label class="field"
                            ><span>تاريخ الميلاد</span
                            ><input v-model="form.dates.birth" type="date"
                        /></label>
                        <label class="field"
                            ><span>تاريخ التعيين</span
                            ><input v-model="form.dates.employment" type="date"
                        /></label>
                        <label class="field"
                            ><span>آخر ترقية</span
                            ><input
                                v-model="form.dates.latestPromotion"
                                type="date"
                        /></label>
                        <label class="field"
                            ><span>الطول (سم)</span
                            ><input
                                v-model="form.height"
                                type="number"
                                min="0"
                                placeholder="١٧٥"
                        /></label>
                        <label class="field"
                            ><span>الوزن (كجم)</span
                            ><input
                                v-model="form.weight"
                                type="number"
                                min="0"
                                placeholder="٧٤"
                        /></label>
                    </div>
                </div>
            </section>

            <section id="social" class="form-section">
                <div class="section-head">
                    <span class="section-number">٠٢</span>
                    <div>
                        <h2>الحالة الاجتماعية</h2>
                        <p>بيانات الأسرة ومحل الإقامة</p>
                    </div>
                </div>
                <div class="field-grid">
                    <label class="field"
                        ><span>الحالة الاجتماعية</span
                        ><select v-model="form.social.maritalStatus">
                            <option value="">اختر الحالة</option>
                            <option>اعزب</option>
                            <option>متزوج</option>
                            <option>ارمل</option>
                            <option>مطلق</option>
                        </select></label
                    >
                    <label class="field"
                        ><span>الديانة</span
                        ><select v-model="form.social.religion">
                            <option value="">اختر الديانة</option>
                            <option>مسلم</option>
                            <option>مسيحي</option>
                        </select></label
                    >
                    <label class="field"
                        ><span>عدد الأبناء</span
                        ><input
                            v-model="form.social.offspring.male"
                            type="number"
                            min="0"
                            placeholder="ذكور"
                    /></label>
                    <label class="field"
                        ><span>عدد البنات</span
                        ><input
                            v-model="form.social.offspring.female"
                            type="number"
                            min="0"
                            placeholder="إناث"
                    /></label>
                    <label class="field"
                        ><span>المحافظة</span
                        ><select v-model="form.social.governorate">
                            <option value="">اختر المحافظة</option>
                            <option
                                v-for="governorate in governorates"
                                :key="governorate"
                                :value="governorate"
                            >
                                {{ governorate }}
                            </option>
                        </select></label
                    >
                    <label class="field field-wide"
                        ><span>تفاصيل العنوان</span
                        ><input
                            v-model="form.social.addressDetail"
                            placeholder="تفاصيل العنوان"
                    /></label>
                </div>
            </section>

            <section id="qualifications" class="form-section">
                <div class="section-head">
                    <span class="section-number">٠٣</span>
                    <div>
                        <h2>المؤهلات والدورات</h2>
                        <p>التخصص العلمي والدورات العسكرية والمدنية</p>
                    </div>
                </div>
                <div class="field-grid">
                    <label class="field"
                        ><span>الدفعة</span
                        ><input
                            v-model="form.qualifications.class"
                            type="number"
                            min="1"
                            step="1"
                    /></label>
                    <label class="field">
                        <span>اعلي تأهيل عسكري</span>
                        <select v-model="form.qualifications.highest_mil_qualification" name="highest_mil_qualification" required>
                            <option v-for="label in militaryQualifications" :key="label" :value="label">
                                {{ label }}
                            </option>
                        </select>
                    </label>
                    <label class="field"
                        ><span>الكلية</span
                        ><select v-model="form.qualifications.college">
                            <option value="">اختر الكلية</option>
                            <option
                                v-for="college in colleges"
                                :key="college"
                                :value="college"
                            >
                                {{ college }}
                            </option>
                        </select></label
                    >
                    <label class="field"
                        ><span>التقدير</span
                        ><select v-model="form.qualifications.grade">
                            <option value="">اختر التقدير</option>
                            <option
                                v-for="grade in qualificationGrades"
                                :key="grade"
                                :value="grade"
                            >
                                {{ grade }}
                            </option>
                        </select></label
                    >
                    <label class="field"
                        ><span>التخصص</span
                        ><input
                            v-model="form.qualifications.specialty"
                            placeholder="مثال: ميكانيكا صواريخ"
                    /></label>
                </div>
                <div
                    v-for="group in ['military', 'civil']"
                    :key="group"
                    class="repeat-block"
                >
                    <div class="repeat-title">
                        <b>{{
                            group === "military"
                                ? "الدورات العسكرية"
                                : "المؤهلات المدنية"
                        }}</b
                        ><button
                            type="button"
                            class="text-button"
                            @click="addCourse(group)"
                        >
                            ＋ إضافة
                        </button>
                    </div>
                    <div
                        v-for="(item, index) in form.qualifications[group]"
                        :key="index"
                        class="repeat-row"
                    >
                        <input
                            v-model="item.name"
                            :placeholder="
                                group === 'military'
                                    ? 'اسم الدورة'
                                    : 'اسم المؤهل'
                            "
                        />
                        <input
                            v-model="item.achievedAt"
                            type="date"
                            aria-label="تاريخ الحصول"
                        />
                        <input v-model="item.grade" placeholder="التقدير" />
                        <button
                            type="button"
                            class="remove-button"
                            aria-label="حذف"
                            @click="remove(`qualifications.${group}`, index)"
                        >
                            ×
                        </button>
                    </div>
                </div>
                <div class="checks-row">
                    <label
                        ><input
                            v-model="form.qualifications.arkan"
                            type="checkbox"
                        />
                        أركان حرب</label
                    >
                    <label
                        ><input
                            v-model="form.qualifications.naserAcademy"
                            type="checkbox"
                        />
                        أكاديمية ناصر</label
                    >
                    <label
                        ><input
                            v-model="form.qualifications.msc"
                            type="checkbox"
                        />
                        ماجستير</label
                    >
                    <label
                        ><input
                            v-model="form.qualifications.phd"
                            type="checkbox"
                        />
                        دكتوراه</label
                    >
                </div>
            </section>

            <section id="reports" class="form-section">
                <div class="section-head">
                    <span class="section-number">٠٤</span>
                    <div>
                        <h2>تقارير الكفاءة</h2>
                        <p>تقارير الكفاءة نصف سنوية</p>
                    </div>
                </div>
                <div class="repeat-block">
                    <div class="repeat-title">
                        <b>تقارير الكفاءة</b>
                        <button
                            type="button"
                            class="text-button"
                            @click="
                                add('reports', {
                                    from: '',
                                    to: '',
                                    direct: '',
                                    approved: '',
                                    degree: '',
                                })
                            "
                        >
                            ＋ إضافة
                        </button>
                    </div>
                    <div
                        v-for="(item, i) in form.reports"
                        :key="i"
                        class="repeat-row repeat-row-five report-row"
                    >
                        <label class="report-field">
                            <span>من (شهر/سنة)</span>
                            <input
                                v-model="item.from"
                                type="month"
                                aria-label="من (شهر/سنة)"
                            />
                        </label>
                        <label class="report-field">
                            <span>إلى (شهر/سنة)</span>
                            <input
                                v-model="item.to"
                                type="month"
                                aria-label="إلى (شهر/سنة)"
                            />
                        </label>
                        <label class="report-field">
                            <span>تقدير المباشر</span>
                            <select v-model="item.direct">
                                <option value="">اختر التقدير</option>
                                <option
                                    v-for="grade in qualificationGrades"
                                    :key="grade"
                                    :value="grade"
                                >
                                    {{ grade }}
                                </option>
                            </select>
                        </label>
                        <label class="report-field">
                            <span>تقدير المصدق</span>
                            <select v-model="item.approved">
                                <option value="">اختر التقدير</option>
                                <option
                                    v-for="grade in qualificationGrades"
                                    :key="grade"
                                    :value="grade"
                                >
                                    {{ grade }}
                                </option>
                            </select>
                        </label>
                        <label class="report-field">
                            <span>الدرجة</span>
                            <input
                                v-model="item.degree"
                                type="number"
                                min="0"
                                max="100"
                            />
                        </label>
                        <button
                            type="button"
                            class="remove-button"
                            @click="remove('reports', i)"
                        >
                            ×
                        </button>
                    </div>
                </div>
            </section>

            <section id="career" class="form-section">
                <div class="section-head">
                    <span class="section-number">٠٥</span>
                    <div>
                        <h2>السجل الوظيفي والتقييمات</h2>
                        <p>نتائج اختبارات الترقيات واللغات</p>
                    </div>
                </div>
                <div class="repeat-block">
                    <div class="repeat-title">
                        <b>اختبارات الترقية</b
                        ><button
                            type="button"
                            class="text-button"
                            @click="
                                add('qualifications.promotionEvaluation', {
                                    name: '',
                                    date: '',
                                    grade: '',
                                })
                            "
                        >
                            ＋ إضافة
                        </button>
                    </div>
                    <div
                        v-for="(item, i) in form.qualifications
                            .promotionEvaluation"
                        :key="i"
                        class="repeat-row"
                    >
                        <select v-model="item.name">
                            <option value="">اختر الرتبة</option>
                            <option
                                v-for="rank in ranks"
                                :key="rank.label"
                                :value="rank.label"
                            >
                                {{ rank.label }}
                            </option>
                        </select>
                        <input v-model="item.date" type="date" />
                        <select v-model="item.grade">
                            <option value="">التقدير</option>
                            <option>مضي</option>
                            <option>قصر</option>
                        </select>
                        <button
                            type="button"
                            class="remove-button"
                            @click="
                                remove('qualifications.promotionEvaluation', i)
                            "
                        >
                            ×
                        </button>
                    </div>
                </div>
                <div class="repeat-block">
                    <div class="repeat-title">
                        <b>اختبارات اللغات</b
                        ><button
                            type="button"
                            class="text-button"
                            @click="
                                add('qualifications.languageEvaluation', {
                                    lang: '',
                                    grade: '',
                                })
                            "
                        >
                            ＋ إضافة
                        </button>
                    </div>
                    <div
                        v-for="(item, i) in form.qualifications
                            .languageEvaluation"
                        :key="i"
                        class="repeat-row"
                    >
                        <input v-model="item.lang" placeholder="اللغة" /><input
                            v-model="item.grade"
                            type="number"
                            min="0"
                            max="100"
                            placeholder="الدرجة"
                        /><span></span
                        ><button
                            type="button"
                            class="remove-button"
                            @click="
                                remove('qualifications.languageEvaluation', i)
                            "
                        >
                            ×
                        </button>
                    </div>
                </div>
            </section>

            <section id="positions" class="form-section">
                <div class="section-head">
                    <span class="section-number">٠٦</span>
                    <div>
                        <h2>الوظائف السابقة</h2>
                    </div>
                </div>
                <div class="repeat-block">
                    <div class="repeat-title">
                        <b>الوظائف السابقة</b
                        ><button
                            type="button"
                            class="text-button"
                            @click="
                                add('previousPositions', {
                                    position: '',
                                    startAt: '',
                                })
                            "
                        >
                            ＋ إضافة
                        </button>
                    </div>
                    <div
                        v-for="(item, i) in form.previousPositions"
                        :key="i"
                        class="repeat-row position-row"
                    >
                        <input
                            v-model="item.position"
                            placeholder="المسمى الوظيفي"
                        />
                        <label class="position-date">
                            <span>حتى</span>
                            <input v-model="item.startAt" type="date" />
                        </label>
                        <button
                            type="button"
                            class="remove-button"
                            @click="remove('previousPositions', i)"
                        >
                            ×
                        </button>
                    </div>
                </div>
            </section>

            <section id="missions" class="form-section">
                <div class="section-head">
                    <span class="section-number">٠٧</span>
                    <div>
                        <h2>المأموريات والبعثات والانتدابات</h2>
                        <p>الانتدابات والسفر</p>
                    </div>
                </div>
                <div class="repeat-block">
                    <div class="repeat-title">
                        <b>بعثات ومأموريات</b
                        ><button
                            type="button"
                            class="text-button"
                            @click="
                                add('travel', {
                                    country: '',
                                    cause: '',
                                    from: '',
                                    to: '',
                                })
                            "
                        >
                            ＋ إضافة
                        </button>
                    </div>
                    <div
                        v-for="(item, i) in form.travel"
                        :key="i"
                        class="repeat-row repeat-row-five mission-row"
                    >
                        <label class="mission-field">
                            <span>الدولة</span>
                            <input
                                v-model="item.country"
                                placeholder="الدولة"
                            />
                        </label>
                        <label class="mission-field">
                            <span>الغرض</span>
                            <input v-model="item.cause" placeholder="الغرض" />
                        </label>
                        <label class="mission-field">
                            <span>من</span>
                            <input v-model="item.from" type="date" />
                        </label>
                        <label class="mission-field">
                            <span>إلى</span>
                            <input v-model="item.to" type="date" />
                        </label>
                        <button
                            type="button"
                            class="remove-button"
                            @click="remove('travel', i)"
                        >
                            ×
                        </button>
                    </div>
                </div>
            </section>

            <section id="penalties" class="form-section">
                <div class="section-head">
                    <span class="section-number">٠٨</span>
                    <div>
                        <h2>الجزاءات</h2>
                    </div>
                </div>

                <div class="repeat-block">
                    <div class="repeat-title">
                        <b>الجزاءات والمحاكمات</b
                        ><button
                            type="button"
                            class="text-button"
                            @click="add('penalties', { penalty: '', date: '' })"
                        >
                            ＋ إضافة
                        </button>
                    </div>
                    <div
                        v-for="(item, i) in form.penalties"
                        :key="i"
                        class="repeat-row"
                    >
                        <input
                            v-model="item.penalty"
                            placeholder="بيان الجزاء"
                        /><input v-model="item.date" type="date" /><span></span
                        ><button
                            type="button"
                            class="remove-button"
                            @click="remove('penalties', i)"
                        >
                            ×
                        </button>
                    </div>
                </div>
            </section>

            <section id="additional" class="form-section">
                <div class="section-head">
                    <span class="section-number">٠٩</span>
                    <div>
                        <h2>بيانات إضافية</h2>
                        <p>الموقف الطبي و ملاحظات إضافية</p>
                    </div>
                </div>

                <div class="field-grid">
                    <label class="field"
                        ><span>الوصف الطبي</span
                        ><input
                            v-model="form.health.description"
                            placeholder="الموقف الطبي"
                    /></label>
                    <label class="field"
                        ><span>الحالة الطبية</span
                        ><input
                            v-model="form.health.status"
                            placeholder="الحالة / درجة اللياقة"
                    /></label>
                </div>

                <div class="repeat-block">
                    <div class="repeat-title">
                        <b>ملاحظات</b
                        ><button
                            type="button"
                            class="text-button"
                            @click="form.notes.push('')"
                        >
                            ＋ إضافة ملاحظة
                        </button>
                    </div>
                    <div
                        v-for="(_, i) in form.notes"
                        :key="i"
                        class="repeat-row"
                    >
                        <input
                            v-model="form.notes[i]"
                            placeholder="أضف ملاحظة"
                        /><span></span><span></span
                        ><button
                            type="button"
                            class="remove-button"
                            @click="remove('notes', i)"
                        >
                            ×
                        </button>
                    </div>
                </div>
            </section>

            <div class="form-actions">
                <span><i>*</i> حقول مطلوبة</span>
                <div>
                    <RouterLink
                        v-if="isEdit"
                        class="button secondary"
                        :to="`/employees/${employee._id}`"
                        >إلغاء</RouterLink
                    ><button
                        class="button primary"
                        type="submit"
                        :disabled="saving"
                    >
                        <span v-if="saving" class="spinner small"></span
                        >{{
                            saving
                                ? "جارٍ الحفظ…"
                                : isEdit
                                  ? "حفظ التعديلات"
                                  : "حفظ بيانات الموظف"
                        }}
                        <b>←</b>
                    </button>
                </div>
            </div>
        </form>
    </div>
</template>

<style scoped>
.rank-fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    min-width: 0;
}
.report-field {
    display: grid;
    gap: 5px;
    min-width: 0;
    color: var(--ink);
    font-size: 12px;
    font-weight: 600;
}

.report-field input,
.report-field select {
    width: 100%;
}

.mission-field {
    display: grid;
    gap: 5px;
    min-width: 0;
    color: var(--ink);
    font-size: 12px;
    font-weight: 600;
}

.mission-field input {
    width: 100%;
}

.mission-row {
    grid-template-columns: repeat(4, minmax(0, 1fr)) 40px;
}

.position-row {
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) 40px;
}

.position-date {
    display: flex;
    flex-direction: row;
    direction: rtl;
    align-items: center;
    gap: 8px;
    min-width: 0;
    color: var(--ink);
    font-size: 12px;
    font-weight: 600;
}

.position-date input {
    flex: 1;
    width: 100%;
    min-width: 0;
}

@media (max-width: 760px) {
    .report-row {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .report-row .remove-button {
        justify-self: start;
        width: 32px;
    }

    .mission-row {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .mission-row .remove-button {
        justify-self: start;
        width: 40px;
    }

    .position-row {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 40px;
    }
}
</style>

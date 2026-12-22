import mongoose from "mongoose";

export const RANKS = [
    { label: "لواء", weight: 80 },
    { label: "عميد", weight: 70 },
    { label: "عقيد", weight: 60 },
    { label: "مقدم", weight: 50 },
    { label: "رائد", weight: 40 },
    { label: "نقيب", weight: 30 },
    { label: "ملازم اول", weight: 20 },
    { label: "ملازم", weight: 10 },
];

export const MILITARY_QUALIFICATIONS = [
    { label: "فصائل", weight: 10 },
    { label: "سرايا", weight: 20 },
    { label: "كتائب", weight: 30 },
    { label: "الوية", weight: 40 },
];

export const DEFAULT_MILITARY_QUALIFICATION = MILITARY_QUALIFICATIONS[0].label;
export const MILITARY_QUALIFICATION_LABELS = MILITARY_QUALIFICATIONS.map(({ label }) => label);

export const GOVERNORATES = [
  'القاهرة',
  'الإسكندرية',
  'البحيرة',
  'الدقهلية',
  'الشرقية',
  'القليوبية',
  'الغربية',
  'المنوفية',
  'كفر الشيخ',
  'دمياط',
  'بورسعيد',
  'الإسماعيلية',
  'السويس',
  'الجيزة',
  'الفيوم',
  'بني سويف',
  'المنيا',
  'أسيوط',
  'سوهاج',
  'قنا',
  'الأقصر',
  'أسوان',
  'الوادي الجديد',
  'مطروح',
  'شمال سيناء',
  'جنوب سيناء',
  'البحر الأحمر',
];

export const COLLEGES = [
  'الكلية الفنية العسكرية',
  'الكلية الحربية',
  'الكلية العسكرية التكنولوجية',
  'جامعي',
  'كلية الضباط الاحتياط',
  'المعهد الفني ق.م',
];

export const QUALIFICATION_GRADES = ['ممتاز', 'جيد جدًا', 'جيد', 'مقبول'];

const courseSchema = new mongoose.Schema(
    {
        name: { type: String, trim: true, required: true },
        achievedAt: Date,
        grade: mongoose.Schema.Types.Mixed,
    },
    { _id: true },
);

const employeeSchema = new mongoose.Schema(
    {
        image: { type: String, default: "" },
        rank: {
            type: String,
            required: [true, "الرتبة مطلوبة"],
            enum: RANKS.map(({ label }) => label),
        },
        type: { type: String, enum: ["عامل", "فني", ""] },
        current_unit: { type: String, trim: true },
        name: { type: String, required: [true, "الاسم مطلوب"], trim: true },
        milId: {
            type: String,
            required: [true, "الرقم العسكري مطلوب"],
            trim: true,
            unique: true,
        },
        seniorityId: { type: String, trim: true },
        nationalId: {
            type: String,
            trim: true,
            sparse: true,
            unique: true,
            match: [/^\d{14}$/, "الرقم القومي يجب أن يتكون من 14 رقمًا"],
        },
        dates: { birth: Date, employment: Date, latestPromotion: Date, measurement: Date, currentPosition: Date },
        serviceBranch: { type: String, trim: true, default: "أ.ذ" },
        serviceType: { type: String, trim: true },
        otherDisciplinaryData: { type: String, trim: true },
        awards: [{ name: String, date: Date, grade: String }],
        currentCivilTraining: [{ name: String, date: Date, grade: String }],
        currentMissions: [{ name: String, date: Date, grade: String }],
        height: { type: Number, min: 0 },
        weight: { type: Number, min: 0 },
        phones: { type: [String], default: [] },
        social: {
            maritalStatus: {
                type: String,
                enum: ["اعزب", "متزوج", "ارمل", "مطلق", ""],
            },
            religion: { type: String, enum: ["مسلم", "مسيحي", ""] },
            offspring: {
                male: { type: Number, min: 0, default: 0 },
                female: { type: Number, min: 0, default: 0 },
            },
            addressDetail: String,
            governorate: { type: String, enum: [...GOVERNORATES, ''] },
            address: { type: String, select: false },
        },
        qualifications: {
            highest_mil_qualification: {
                type: String,
                enum: MILITARY_QUALIFICATION_LABELS,
                default: DEFAULT_MILITARY_QUALIFICATION,
                required: true,
            },
            class: { type: Number, min: 0 },
            college: { type: String, enum: [...COLLEGES, ''] },
            grade: { type: String, enum: [...QUALIFICATION_GRADES, ''] },
            specialty: String,
            military: { type: [courseSchema], default: [] },
            civil: { type: [courseSchema], default: [] },
            arkan: { type: Boolean, default: false },
            naserAcademy: { type: Boolean, default: false },
            msc: { type: Boolean, default: false },
            phd: { type: Boolean, default: false },
            promotionEvaluation: [{ name: String, date: Date, grade: String }],
            languageEvaluation: [
                {
                    lang: String,
                    grade: { type: Number, min: 0, max: 100 },
                },
            ],
        },
        reports: [
            {
                from: String,
                to: String,
                direct: { type: String, enum: [...QUALIFICATION_GRADES, ''] },
                approved: { type: String, enum: [...QUALIFICATION_GRADES, ''] },
                reportType: String,
                remark: String,
                directDegree: { type: Number, min: 0, max: 100 },
                degree: { type: Number, min: 0, max: 100 },
            },
        ],
        travel: [{ country: String, cause: String, from: Date, to: Date }],
        travelUnlock: Date,
        previousPositions: [{ position: String, startAt: Date }],
        penalties: [{ penalty: String, date: Date }],
        health: { description: String, status: String },
        notes: { type: [String], default: [] },
        deletedAt: { type: Date, default: null, index: true },
    },
    { timestamps: true, strict: "throw", optimisticConcurrency: true },
);

employeeSchema.index({ deletedAt: 1, milId: 1 });
employeeSchema.index({ deletedAt: 1, travelUnlock: 1 });

export const Employee =
    mongoose.models.Employee || mongoose.model("Employee", employeeSchema);

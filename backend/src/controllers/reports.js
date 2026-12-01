import mongoose from "mongoose";
import { Employee } from "../models/employee.js";
import { Group } from "../models/group.js";
import { workbook } from "../services/report-workbook.js";

const fields = {
    name: "الاسم",
    rank: "الرتبة",
    current_unit: "الوحدة الحالية",
    milId: "الرقم العسكري",
    seniorityId: "رقم الأقدمية",
    nationalId: "الرقم القومي",
    "dates.birth": "تاريخ الميلاد",
    "dates.employment": "تاريخ التعيين",
    "dates.latestPromotion": "آخر ترقية",
    height: "الطول",
    weight: "الوزن",
    phones: "أرقام الهاتف",
    "social.maritalStatus": "الحالة الاجتماعية",
    "social.religion": "الديانة",
    "social.offspring.male": "عدد الأبناء",
    "social.offspring.female": "عدد البنات",
    "social.addressDetail": "العنوان",
    "social.governorate": "المحافظة",
    "qualifications.class": "الدفعة",
    "qualifications.college": "الكلية",
    "qualifications.grade": "التقدير",
    "qualifications.specialty": "التخصص",
    "qualifications.highest_mil_qualification": "اعلي تأهيل عسكري",
    "qualifications.arkan": "أركان حرب",
    "qualifications.naserAcademy": "أكاديمية ناصر",
    "qualifications.msc": "الماجستير",
    "qualifications.phd": "الدكتوراه",
    "qualifications.military": "الدورات العسكرية",
    "qualifications.civil": "الدورات المدنية",
    "qualifications.promotionEvaluation": "تقييمات الترقية",
    "qualifications.languageEvaluation": "تقييمات اللغة",
    reports: "تقارير الكفاءة",
    travel: "السفر",
    previousPositions: "المناصب السابقة",
    penalties: "الجزاءات",
    "health.status": "الحالة الصحية",
    "health.description": "الوصف الصحي",
    notes: "الملاحظات",
};

const entryLabels = {
    name: "الاسم",
    achievedAt: "التاريخ",
    grade: "التقدير",
    date: "التاريخ",
    lang: "اللغة",
    from: "من",
    to: "إلى",
    direct: "المباشر",
    approved: "المصدق",
    degree: "الدرجة",
    country: "الدولة",
    cause: "السبب",
    position: "المنصب",
    startAt: "البداية",
    penalty: "الجزاء",
};

const defaults = ["name", "rank", "milId", "seniorityId"];
export const reportFields = (_req, res) =>
    res.json({
        fields: Object.entries(fields).map(([id, label]) => ({ id, label })),
        defaults,
    });

function display(value) {
    if (value == null) return "";
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    if (typeof value === "boolean") return value ? "نعم" : "لا";
    if (Array.isArray(value))
        return value
            .map(display)
            .filter((value) => value !== "")
            .join("\n");
    if (typeof value === "object") {
        return Object.entries(entryLabels)
            .filter(([key]) => value[key] != null && value[key] !== "")
            .map(([key, label]) => label + ": " + display(value[key]))
            .join("، ");
    }
    return value;
}

export async function exportReport(req, res) {
    const { scope, id } = req.params;
    const { title, columns, format } = req.body ?? {};
    if (
        !["groups", "employees"].includes(scope) ||
        !mongoose.isObjectIdOrHexString(id) ||
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 150 ||
        !Array.isArray(columns) ||
        !columns.length ||
        columns.length > Object.keys(fields).length ||
        new Set(columns).size !== columns.length ||
        !columns.every(
            (column) =>
                typeof column === "string" && Object.hasOwn(fields, column),
        ) ||
        !["pdf", "xlsx"].includes(format)
    ) {
        return res
            .status(400)
            .json({ error: "أدخل عنواناً صالحاً وحدد الحقول وصيغة التقرير." });
    }

    const filter = { deletedAt: null, _id: id };
    if (scope === "groups") {
        const group = await Group.findOne(filter).select("memberIds").lean();
        if (!group)
            return res
                .status(404)
                .json({ error: "لم يتم العثور على المجموعة" });
        filter._id = { $in: group.memberIds };
    }

    const projection = columns.includes("rank") ? [...columns, "type"] : columns;
    const employees = await Employee.find(filter)
        .select(projection.join(" "))
        .collation({ locale: "ar", numericOrdering: true })
        .sort({ milId: 1, _id: 1 })
        .lean();
    if (!employees.length && scope === "employees") {
        return res.status(404).json({ error: "لم يتم العثور على الموظف" });
    }
    const data = {
        title: title.trim(),
        headers: columns.map((column) => fields[column]),
        rows: employees.map((employee) =>
            columns.map((column) => {
                const value = column
                    .split(".")
                    .reduce((value, key) => value?.[key], employee);
                if (column === "rank" && value && employee.type === "فني") {
                    return `${value} ف`;
                }
                return display(value);
            }),
        ),
    };
    if (format === "pdf") return res.json(data);
    res.attachment("hr-report.xlsx")
        .type(
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        )
        .send(workbook(data));
}

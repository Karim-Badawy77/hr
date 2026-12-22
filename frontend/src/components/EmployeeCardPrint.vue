<script setup>
import { newestPositions } from "../previousPositions.js";
import { cardDate as date, digits as n, duration } from './cardFormat.js';

const { employee: e } = defineProps({ employee: { type: Object, required: true } });
const social = e.social ?? {};
const kids = social.offspring ?? {};
const q = e.qualifications ?? {};
const weightGain = Number.isFinite(Number(e.weight)) && Number.isFinite(Number(e.height)) && e.weight != null && e.height != null && e.weight !== '' && e.height !== ''
  ? Number(e.weight) + 100 - Number(e.height) : '';
const bodyMetricsDate = e.dates?.measurement;
const service = [
  ['عامة', ...duration(e.dates?.employment)],
  ['بالرتبة', ...duration(e.dates?.latestPromotion)],
];
function reportEndMonth(value) {
  const match = /^(\d{1,2})\/(\d{4})$/.exec(String(value ?? ""));
  return match ? Number(match[2]) * 12 + Number(match[1]) : -Infinity;
}
const reports = [...(e.reports ?? [])].sort((a, b) => reportEndMonth(b.to) - reportEndMonth(a.to));
const notes = (e.notes ?? []).filter(note => note?.trim());
const disciplinaryRows = [
  ...(e.penalties ?? []).filter(item => item.penalty?.trim() || item.date)
    .map(item => ({ text: item.penalty, date: item.date })),
  ...[e.otherDisciplinaryData]
    .filter(value => value?.trim())
    .map(value => ({ text: value, date: null })),
];
const courses = [
  ['تأهيل عسكري', q.military],
  ['تأهيل مدني', q.civil],
  ['امتحانات الترقي', q.promotionEvaluation],
  ['تأهيل مدني حالي', e.currentCivilTraining],
  ['بعثات حالية', e.currentMissions],
];
</script>

<template>
  <article class="print-report employee-card" dir="rtl" lang="ar">
    <h1>كارت بيانات ضابط بالخدمة</h1>
    <div class="frame">
      <div class="identity">
        <div>
          <div class="names">
            <span>{{ n(e.seniorityId) }}</span><span>{{ e.rank }} {{ e.type }}</span>
            <span>{{ n(e.name) }}</span><span>السلاح</span><span>{{ e.serviceBranch || e.branchCode }}</span>
          </div>
          <div class="posting">
            <div><div>{{ n(e.milId) }}　 {{ n(q.specialty) }}</div><div>نوع الخدمة {{ e.serviceType }}</div></div>
            <b>الوظيفة<br>الحالية</b><div class="posting-position">
              <span>{{ n(e.current_unit) }}</span>
              <footer v-if="e.dates?.currentPosition"><bdi dir="ltr">{{ date(e.dates.currentPosition) }}</bdi></footer>
            </div>
          </div>
          <div class="dates">
            <span>ت. التعيين　 <bdi dir="ltr">{{ date(e.dates?.employment) }}</bdi></span>
            <span>ت. الترقي　 <bdi dir="ltr">{{ date(e.dates?.latestPromotion) }}</bdi></span>
            <span>ت. الميلاد　 <bdi dir="ltr">{{ date(e.dates?.birth) }}</bdi></span>
          </div>
          <div class="measure">الطول {{ n(e.height) }} سم　 الوزن {{ n(e.weight) }} كجم　 مقدار الزيادة في الوزن {{ n(weightGain) }} كجم　 في يوم <bdi dir="ltr">{{ date(bodyMetricsDate) }}</bdi></div>
          <div class="personal">
            <div class="service">
              <u>مدة الخدمة:</u><u>شهر</u><u>سنة</u>
              <template v-for="row in service" :key="row[0]">
                <span v-for="(cell,i) in row" :key="i">{{ cell }}</span>
              </template>
            </div>
            <div><div><u>الحالة الاجتماعية:</u> {{ social.maritalStatus }}</div><div><u>الديانة:</u> {{ social.religion }}</div></div>
            <div>
              <u>عدد الأولاد:</u> {{ kids.male != null && kids.female != null ? n(kids.male + kids.female) : '' }}
              <div class="children"><span>ذكور<br>{{ n(kids.male) }}</span><span>إناث<br>{{ n(kids.female) }}</span></div>
            </div>
            <div class="contact">
              <u>العنوان:</u><span>{{ n([social.addressDetail, social.governorate].filter(Boolean).join(' - ')) }}</span>
              <u>التليفون:</u><span>{{ e.phones?.map(n).join(' / ') }}</span>
            </div>
          </div>
        </div>
        <div class="portrait"><img v-if="e.image" :src="e.image" alt=""></div>
      </div>
      <div class="middle">
        <div>
          <div class="fitness"><span>درجة اللياقة</span><span>{{ e.health?.status }}</span><span>{{ n(e.health?.description) }}</span></div>
          <div v-for="[label, rows] in courses" :key="label" class="course">
            <u>{{ label }}</u>
            <div>
              <div v-for="(item,i) in rows" :key="i" class="course-row">
                <span>{{ n(item.name) }}</span><span>{{ n(item.grade) }}</span><bdi dir="ltr">{{ date(item.achievedAt || item.date) }}</bdi>
              </div>
            </div>
          </div>
        </div>
        <div class="scores">
          <table>
            <colgroup><col style="width:19%"><col span="2" style="width:16%"><col style="width:11%"><col style="width:7%"><col style="width:11%"><col style="width:7%"><col></colgroup>
            <thead><tr><th>التقارير</th><th>بداية</th><th>نهاية</th><th colspan="2">المباشر</th><th colspan="2">المصدق</th><th>ملحوظة</th></tr></thead>
            <tbody><tr v-for="i in 10" :key="i">
              <td><template v-if="reports[i-1]">{{ reportEndMonth(reports[i-1].to) - reportEndMonth(reports[i-1].from) + 1 >= 12 ? "سنوي" : "أقل من سنوي" }}</template></td><td dir="ltr">{{ date(reports[i-1]?.from) }}</td><td dir="ltr">{{ date(reports[i-1]?.to) }}</td>
              <td>{{ reports[i-1]?.direct }}</td><td>{{ n(reports[i-1]?.directDegree) }}</td>
              <td>{{ reports[i-1]?.approved }}</td><td>{{ n(reports[i-1]?.degree) }}</td><td>{{ reports[i-1]?.remark }}</td>
            </tr></tbody>
          </table>
        </div>
      </div>
      <div class="history">
        <div>
          <h2>السفريات السابقة:</h2>
          <table>
            <thead><tr><th style="width:50%">اسم البعثة / المأمورية</th><th style="width:14%">الدولة</th><th>تاريخ السفر</th><th>تاريخ العودة</th></tr></thead>
            <tbody><tr v-for="(trip,i) in e.travel" :key="i">
              <td>{{ n(trip.cause) }}</td><td>{{ trip.country }}</td><td dir="ltr">{{ date(trip.from) }}</td><td dir="ltr">{{ date(trip.to) }}</td>
            </tr></tbody>
          </table>
          <div class="awards">
            <h2>الأوسمة والأنواط:</h2>
            <table>
              <thead><tr><th>النوط / الوسام</th><th style="width:20%">التاريخ</th></tr></thead>
              <tbody><tr v-for="(award, i) in e.awards" :key="award._id ?? i"><td>{{ award.name }}</td><td dir="ltr">{{ date(award.date) }}</td></tr></tbody>
            </table>
            <section class="penalties">
              <h2>الجزاءات و المحاكمات / بيانات أخرى:</h2>
              <table v-if="disciplinaryRows.length">
                <thead><tr><th>البيان</th><th style="width:20%">التاريخ</th></tr></thead>
                <tbody>
                  <tr v-for="(item, i) in disciplinaryRows" :key="i">
                    <td>{{ n(item.text) }}</td><td dir="ltr">{{ date(item.date) }}</td>
                  </tr>
                </tbody>
              </table>
              <p v-else class="penalties-empty">لا يكن</p>
            </section>
            <section class="penalties">
              <h2>ملاحظات</h2>
              <table>
                <tbody>
                  <tr v-for="(note, i) in notes" :key="i"><td>{{ n(note) }}</td></tr>
                </tbody>
              </table>
            </section>
          </div>
        </div>
        <div>
          <h2>الوحدات / الوظائف السابقة:</h2>
          <table class="jobs">
            <thead><tr><th>الوحدة / الوظيفة</th><th style="width:22%">ت. الشغل</th></tr></thead>
            <tbody><tr v-for="(job,i) in newestPositions(e.previousPositions ?? [])" :key="i">
              <td>{{ n(job.position) }}</td><td dir="ltr">{{ date(job.startAt) }}</td>
            </tr></tbody>
          </table>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
@page employee-card { size: A4 portrait; margin: 5mm 6mm 10mm; }
.employee-card.print-report {
  page: employee-card;
  font: bold 9pt/1.18 "Times New Roman", serif;
  font-synthesis: weight;
  text-align: center;
  overflow-wrap: anywhere;
  print-color-adjust: exact;
  background: white;
}
.employee-card h1 { height: 11mm; margin: 0; font-size: 15pt; letter-spacing: normal; text-decoration: underline; }
.frame { min-height: 270mm; border: .5mm solid; }
.identity, .middle, .history, .personal, .course, .course-row, .contact, .service, .posting, .names {
  display: grid;
}
.identity { grid-template-columns: 83% 17%; border-bottom: .55mm solid; }
.portrait { border-right: .5mm solid; padding-top: 7mm; }
.portrait img { width: 28mm; height: 30mm; object-fit: contain; filter: grayscale(1); }
.names { grid-template-columns: 16% 15% 45% 8% 16%; align-items: center; min-height: 7mm; }
.posting { grid-template-columns: 36% 9% 53%; min-height: 12mm; }
.posting > div:first-child { line-height: 6mm; text-align: right; padding-right: 7mm; }
.posting b { align-self: start; background: #eee; }
.posting-position { display: flex; flex-direction: column; justify-content: space-between; border: .2mm solid #666; text-align: right; padding: .5mm; }
.posting-position footer { text-align: left; }
.dates, .children, .fitness { display: flex; justify-content: space-around; }
.dates { min-height: 5mm; }
.measure { min-height: 6mm; margin: 0 1mm .5mm 7mm; border: .2mm solid #777; background: #ddd; line-height: 5mm; }
.personal { grid-template-columns: 23% 25% 17% 35%; min-height: 17mm; border-top: .55mm solid; }
.personal > div { padding-top: .8mm; }
.personal > div:nth-child(2) { line-height: 7mm; }
.service { grid-template-columns: 48% 26% 26%; border-left: .55mm solid; }
.contact { grid-template-columns: 26% 74%; align-items: start; }
.contact span, .children { font-size: 8pt; }
.middle { grid-template-columns: 64% 36%; border-bottom: .55mm solid; }
.fitness { min-height: 10mm; border-bottom: .55mm solid; padding: 1mm; justify-content: space-between; padding-left: 30%; }
.course { grid-template-columns: 26% 74%; min-height: 8mm; padding-top: 1.5mm; }
.course-row { grid-template-columns: 45% 25% 30%; break-inside: avoid; }
.scores { border-right: .55mm solid; padding: 1mm 4mm 2mm 0; font-size: 7pt; }
.employee-card table { width: 100%; table-layout: fixed; border-collapse: collapse; margin: 0; }
.employee-card table :is(td, th) { border: .18mm solid #555; height: 4.8mm; padding: 0; text-align: center; vertical-align: middle; white-space: normal; }
.employee-card th { background: #eee; }
.scores td:nth-child(4), .scores td:nth-child(6) { font-size: 6pt; }
.scores th { background: #ccc; }
.history { grid-template-columns: 53.5% 43.5%; gap: 3%; padding: 2mm .7mm 0; }
.history h2 { text-align: right; margin: 0; font: bold 10pt/6mm "Times New Roman", serif; text-decoration: underline; break-after: avoid; }
.employee-card .jobs td { height: 6.2mm; }
.employee-card .jobs td:first-child { text-align: right; }
.awards { margin-top: 1.5mm; border: .2mm solid #555; }
.penalties { border-top: .2mm solid #555; }
.penalties-empty { margin: 0; padding: 1mm; font-size: 16pt; font-weight: bold; text-align: center; }
</style>

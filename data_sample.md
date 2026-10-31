# Employee sample

## Basics

- image
- rank : ملازم اول
- name : احمد محمد محمود علي حسن
- mil_id : 180152
- seniority_id : 54993م
- national_id : 30208020154867
- dates: {
  birth: 02/08/2002,
  employment: 30/06/2025,
  latest_promotion: 01/01/2026,
  }
- hieght : 175
- weight : 74
- phone: {
  01025985473,
  01147852674,
  0226432891
  }

## Social Status الحاة الاجتماعية

- marital_status : اعزب | متزوج | ارمل | مطلق
- religion : مسلم | مسيحي
- offspring: {
  male: 2,
  female: 1
  }
- address : <span dir="rtl">18 ش الطيران مدينة نصر, القاهرة</span>

## Qualifications تأهيلات

- class: <span dir="rtl">62 فنية عسكرية</span>
- specialty: ميكانيكا صواريخ
- military:  
  {
  {
  name: الفرقة الاساسية اسلحة و ذخيرة,
  acheived: 20/04/2026,
  grade: 83
  },
  {
  name: الفرقة الاساسية جودة,
  acheived: 16/08/2026,
  grade: 83
  }
  }

- civil:  
  {
  {
  name: بكالوريوس هندسة ميكانيكا صواريخ,
  acheivedAt: 30/06/2025,
  grade: جيد جدا
  },
  {
  name: ماجيستير هايدروليك,
  acheivedAt: 20/10/2026,
  grade:
  }
  }
- arkan : false //حائز علي شهادة اركان حرب
- naser_academy : false //حائز علي شهادة اكاديمية ناصر
- msc : true //حائز علي شهادة الماجيستير
- phd : false //حائز علي شهادة الدكتوراه
- promotion_evaluation: // اختبارات الترقي  
  {
  {
  name: ترقي ملازم اول,
  date: 30/06/2026,
  grade: مضي | قصر
  },
  }
- language_evaluation: // اختبارات اللغة  
  {
  {
  lang: انجليزي,
  grade: 86
  },
  {
  lang: روسي,
  grade: 90
  }
  }

## Reports تقارير

- {
  {
  from: 07/2025,
  to: 12/2025,
  direct: جيد جدا,
  approved: جيد جدا,
  degree: 86
  },
  {
  from: 01/2026,
  to: 06/2026,
  direct: جيد جدا,
  approved: جيد جدا,
  degree: 87
  },
  {
  from: 07/2026,
  to: 12/2026,
  direct: جيد جدا,
  approved: جيد جدا,
  degree: 86
  }
  }

## Safar بعثات و مأموريات

- {
  {
  country: روسيا,
  cause: دورة تأمين فني لمعدات تور ام,
  from: 17/10/2025,
  to: 15/11/2025
  },
  }

## Previous positions وظائف سابقة

- {
  {
  position: فرع ك م ل96 صار م ط,
  startAt: 01/07/2025 // تاريخ الشغل
  },
  {
  position: ضابط اصلاح ورشة 60,
  startAt: 01/07/2026
  }
  }

## Penalties جزاءات و محاكمات

- {
  {
  penalty: text,
  date: 17/09/2026
  },
  }

## Health مواقف طبية

- discription : انزلاق غضروفي
- status : لائق ادني أ

## Notes

- list of strings

---

# Static data

## Ranks

| Rank      | Weight |
| --------- | ------ |
| لواء      | 80     |
| عميد      | 70     |
| عقيد      | 60     |
| مقدم      | 50     |
| رائد      | 40     |
| نقيب      | 30     |
| ملازم اول | 20     |
| ملازم     | 10     |

- rank with higher weight is bigger
- in add/edit pages, make rank a dropdown list

---

<!--
using superpowers skill make a human resourses web app with

- express+mongodb+mongoose+restapi+mvc in backend
- vue in frontend
- project folder structure is 3 folders
    - frontend
    - backend
    - uploads //images uploaded
- all project data and ui are in arabic
- this hr app is for military base so employees have millitary ranks
- split project to stages
    1. data model + add/edit/view employee ui pages
    2. dashboard for search, filtering, grouping, etc.
    3. report exporting
- work now on stage 1 only
- employee data sample in `data_sample.md`
-->

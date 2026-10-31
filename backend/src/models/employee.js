import mongoose from 'mongoose';

export const RANKS = [
  { label: 'لواء', weight: 80 },
  { label: 'عميد', weight: 70 },
  { label: 'عقيد', weight: 60 },
  { label: 'مقدم', weight: 50 },
  { label: 'رائد', weight: 40 },
  { label: 'نقيب', weight: 30 },
  { label: 'ملازم اول', weight: 20 },
  { label: 'ملازم', weight: 10 },
];

const courseSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: true },
  achievedAt: Date,
  grade: mongoose.Schema.Types.Mixed,
}, { _id: true });

const employeeSchema = new mongoose.Schema({
  image: { type: String, default: '' },
  rank: { type: String, required: [true, 'الرتبة مطلوبة'], enum: RANKS.map(({ label }) => label) },
  name: { type: String, required: [true, 'الاسم مطلوب'], trim: true },
  milId: { type: String, required: [true, 'الرقم العسكري مطلوب'], trim: true, unique: true },
  seniorityId: { type: String, trim: true, sparse: true, unique: true },
  nationalId: { type: String, trim: true, sparse: true, unique: true },
  dates: { birth: Date, employment: Date, latestPromotion: Date },
  height: { type: Number, min: 0 },
  weight: { type: Number, min: 0 },
  phones: { type: [String], default: [] },
  social: {
    maritalStatus: { type: String, enum: ['اعزب', 'متزوج', 'ارمل', 'مطلق', ''] },
    religion: { type: String, enum: ['مسلم', 'مسيحي', ''] },
    offspring: { male: { type: Number, min: 0, default: 0 }, female: { type: Number, min: 0, default: 0 } },
    address: String,
  },
  qualifications: {
    class: String,
    specialty: String,
    military: { type: [courseSchema], default: [] },
    civil: { type: [courseSchema], default: [] },
    arkan: { type: Boolean, default: false },
    naserAcademy: { type: Boolean, default: false },
    msc: { type: Boolean, default: false },
    phd: { type: Boolean, default: false },
    promotionEvaluation: [{ name: String, date: Date, grade: String }],
    languageEvaluation: [{ lang: String, grade: Number }],
  },
  reports: [{ from: String, to: String, direct: String, approved: String, degree: Number }],
  travel: [{ country: String, cause: String, from: Date, to: Date }],
  previousPositions: [{ position: String, startAt: Date }],
  penalties: [{ penalty: String, date: Date }],
  health: { description: String, status: String },
  notes: { type: [String], default: [] },
  deletedAt: { type: Date, default: null, index: true },
}, { timestamps: true, strict: 'throw' });

employeeSchema.index({ deletedAt: 1, milId: 1 });

export const Employee = mongoose.models.Employee || mongoose.model('Employee', employeeSchema);

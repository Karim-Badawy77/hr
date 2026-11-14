import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: [true, 'اسم المجموعة مطلوب'] },
  description: { type: String, trim: true, required: [true, 'وصف المجموعة مطلوب'] },
  memberIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }],
  deletedAt: { type: Date, default: null, index: true },
}, { timestamps: true });

export const Group = mongoose.models.Group || mongoose.model('Group', groupSchema);

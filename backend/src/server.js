import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';

const port = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/military_hr';

try {
  await mongoose.connect(mongoUri);
  createApp().listen(port, () => console.log(`خادم الموارد البشرية يعمل على المنفذ ${port}`));
} catch (error) {
  console.error('تعذر الاتصال بقاعدة البيانات:', error.message);
  process.exitCode = 1;
}

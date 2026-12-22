import mongoose from 'mongoose';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Employee } from '../src/models/employee.js';

export async function backfillServiceBranch() {
  const result = await Employee.collection.updateMany(
    { $or: [
      { serviceBranch: { $exists: false } },
      { serviceBranch: null },
      { serviceBranch: '' },
    ] },
    { $set: { serviceBranch: 'أ.ذ' } },
  );
  return result.modifiedCount;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/military_hr');
    const updated = await backfillServiceBranch();
    console.log(`Backfilled service branch for ${updated} employees`);
  } catch (error) {
    console.error('Service branch migration failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

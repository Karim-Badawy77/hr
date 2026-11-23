import mongoose from 'mongoose';
import { Employee } from '../src/models/employee.js';
import { travelUnlock } from '../src/services/travel-policy.js';

const pending = { travelUnlock: { $exists: false } };
try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/military_hr');
  let updated = 0;
  for await (const employee of Employee.find(pending).select('travel').lean().cursor()) {
    const result = await Employee.collection.updateOne(
      { _id: employee._id, ...pending },
      { $set: { travelUnlock: travelUnlock(employee.travel ?? []) } },
    );
    updated += result.modifiedCount;
  }
  console.log(`Backfilled travel unlock dates for ${updated} employees`);
} catch (error) {
  console.error('Travel unlock backfill failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

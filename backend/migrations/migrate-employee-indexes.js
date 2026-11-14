import mongoose from 'mongoose';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Employee } from '../src/models/employee.js';

export async function migrateEmployeeIndexes() {
  try {
    const indexes = await Employee.collection.indexes();
    for (const { name, key, unique } of indexes) {
      if (!unique || Object.keys(key).length !== 1 || key.seniorityId !== 1) continue;
      try {
        await Employee.collection.dropIndex(name);
      } catch (error) {
        if (error.code !== 27 && error.code !== 26) throw error;
      }
    }
  } catch (error) {
    if (error.code !== 26) throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/military_hr';
  try {
    await mongoose.connect(uri);
    await migrateEmployeeIndexes();
    console.log('Employee indexes migrated successfully');
  } catch (error) {
    console.error('Employee index migration failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

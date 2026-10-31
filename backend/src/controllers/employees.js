import mongoose from 'mongoose';
import { Employee } from '../models/employee.js';

const notFound = () => Object.assign(new Error('لم يتم العثور على الموظف'), { status: 404 });

function ensureId(id) {
  if (!mongoose.isValidObjectId(id)) throw Object.assign(new Error('معرّف الموظف غير صحيح'), { status: 400 });
}

export async function createEmployee(req, res) {
  const employee = await Employee.create(req.body);
  res.status(201).json(employee);
}

export async function getEmployee(req, res) {
  ensureId(req.params.id);
  const employee = await Employee.findOne({ _id: req.params.id, deletedAt: null });
  if (!employee) throw notFound();
  res.json(employee);
}

export async function updateEmployee(req, res) {
  ensureId(req.params.id);
  const employee = await Employee.findOneAndUpdate(
    { _id: req.params.id, deletedAt: null },
    { $set: req.body },
    { new: true, runValidators: true, overwrite: false },
  );
  if (!employee) throw notFound();
  res.json(employee);
}

export async function deleteEmployee(req, res) {
  ensureId(req.params.id);
  const employee = await Employee.findOneAndUpdate(
    { _id: req.params.id, deletedAt: null },
    { $set: { deletedAt: new Date() } },
    { new: true },
  );
  if (!employee) throw notFound();
  res.json({ message: 'تم حذف سجل الموظف' });
}

export async function replaceEmployeeImage(req, res) {
  ensureId(req.params.id);
  if (!req.file) throw Object.assign(new Error('يرجى اختيار صورة صالحة'), { status: 400 });
  const employee = await Employee.findOne({ _id: req.params.id, deletedAt: null });
  if (!employee) {
    await req.removeUpload?.(req.file.path);
    throw notFound();
  }
  const previousPath = employee.image;
  employee.image = `/uploads/${req.file.filename}`;
  try {
    await employee.save();
  } catch (error) {
    await req.removeUpload?.(req.file.path);
    throw error;
  }
  if (previousPath) await req.removeUpload?.(req.previousUploadPath?.(previousPath));
  res.json({ url: employee.image, employee });
}

import mongoose from 'mongoose';
import { Employee } from '../models/employee.js';
import { publicImageUrl, removeImage, storeImage } from '../services/image-storage.js';
import { travelDay, travelUnlock, validateTravelAssignments } from '../services/travel-policy.js';

const notFound = () => Object.assign(new Error('لم يتم العثور على الموظف'), { status: 404 });

function employeeWithTravelStatus(employee) {
  const result = employee.toJSON();
  const today = travelDay();
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const travel = employee.travel ?? [];
  result.travelUnlock = employee.travelUnlock ?? travelUnlock(travel);
  result.travelBlock = Boolean(result.travelUnlock > today ||
    travel.some(trip => !trip.to && trip.from && trip.from < tomorrow));
  return result;
}

function ensureId(id) {
  if (!mongoose.isValidObjectId(id)) throw Object.assign(new Error('معرّف الموظف غير صحيح'), { status: 400 });
}

export async function createEmployee(req, res) {
  const employee = new Employee({ type: 'عامل', ...req.body });
  await employee.validate();
  validateTravelAssignments(employee.travel ?? []);
  employee.travelUnlock = travelUnlock(employee.travel ?? []);
  await employee.save();
  res.status(201).json(employeeWithTravelStatus(employee));
}

export async function getEmployee(req, res) {
  ensureId(req.params.id);
  const employee = await Employee.findOne({ _id: req.params.id, deletedAt: null });
  if (!employee) throw notFound();
  if (employee.image) employee.image = publicImageUrl(employee.image);
  res.json(employeeWithTravelStatus(employee));
}

export async function updateEmployee(req, res) {
  ensureId(req.params.id);
  const employee = await Employee.findOne({ _id: req.params.id, deletedAt: null });
  if (!employee) throw notFound();
  const previousTravel = [...(employee.travel ?? [])];
  const editableFields = [
    'image', 'rank', 'type', 'current_unit', 'name', 'milId', 'seniorityId', 'nationalId', 'dates',
    'height', 'weight', 'serviceBranch', 'serviceType', 'otherDisciplinaryData', 'awards', 'currentCivilTraining', 'currentMissions', 'phones', 'social', 'qualifications', 'reports',
    'travel', 'previousPositions', 'penalties', 'health', 'notes',
  ];
  for (const field of editableFields) {
    if (Object.hasOwn(req.body, field)) employee.set(field, req.body[field]);
  }
  employee.set('social.address', undefined);
  if (Object.hasOwn(req.body, 'travel')) {
    await employee.validate();
    validateTravelAssignments(employee.travel ?? [], previousTravel);
    employee.travelUnlock = travelUnlock(employee.travel ?? []);
  }
  await employee.save();
  if (employee.image) employee.image = publicImageUrl(employee.image);
  res.json(employeeWithTravelStatus(employee));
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
  const employee = await Employee.findOne({ _id: req.params.id, deletedAt: null }).select('milId image');
  if (!employee) {
    throw notFound();
  }
  const extension = ({ 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' })[req.file.mimetype];
  const imageUrl = await storeImage(req.file.buffer, { milId: employee.milId, extension });
  const previousPath = employee.image;
  employee.image = imageUrl;
  try {
    await employee.save();
  } catch (error) {
    await removeImage(imageUrl);
    throw error;
  }
  if (previousPath && previousPath !== imageUrl) await removeImage(previousPath);
  employee.image = publicImageUrl(employee.image);
  res.json({ url: employee.image, employee });
}

export async function listEmployees(req, res) {
  const employees = await Employee.find({ deletedAt: null });
  for (const employee of employees) if (employee.image) employee.image = publicImageUrl(employee.image);
  res.json(employees);
}

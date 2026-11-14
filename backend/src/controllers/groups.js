import mongoose from 'mongoose';
import { Group } from '../models/group.js';
import { Employee } from '../models/employee.js';

const error = (status, message) => Object.assign(new Error(message), { status });
const notFound = () => error(404, 'لم يتم العثور على المجموعة');
const isId = value => typeof value === 'string' && mongoose.isObjectIdOrHexString(value);

function activeGroup(id) {
  if (!isId(id)) throw error(400, 'معرّف المجموعة غير صحيح');
  return { _id: id, deletedAt: null };
}

function metadata(body) {
  const { name, description } = body ?? {};
  if (typeof name !== 'string' || !name.trim() || typeof description !== 'string' || !description.trim()) {
    throw error(400, 'اسم المجموعة ووصفها مطلوبان');
  }
  return { name: name.trim(), description: description.trim() };
}

async function members(value) {
  if (!Array.isArray(value) || !value.every(isId)) throw error(400, 'معرّفات الموظفين غير صالحة');
  const ids = [...new Set(value.map(id => id.toLowerCase()))];
  if (ids.length && await Employee.countDocuments({ _id: { $in: ids }, deletedAt: null }) !== ids.length) {
    throw error(400, 'أحد الموظفين المحددين غير متاح');
  }
  return ids;
}

async function updateActive(id, update) {
  const group = await Group.findOneAndUpdate(activeGroup(id), update, { new: true, runValidators: true });
  if (!group) throw notFound();
  return group;
}

export async function listGroups(req, res) {
  const groups = await Group.find({ deletedAt: null }).sort({ name: 1, _id: 1 }).lean();
  const ids = [...new Set(groups.flatMap(group => group.memberIds.map(String)))];
  const activeIds = await Employee.distinct('_id', { _id: { $in: ids }, deletedAt: null });
  const active = new Set(activeIds.map(String));
  res.json(groups.map(({ _id, name, description, memberIds }) => ({
    _id, name, description, memberCount: memberIds.filter(id => active.has(String(id))).length,
  })));
}

export async function getGroup(req, res) {
  const group = await Group.findOne(activeGroup(req.params.id)).lean();
  if (!group) throw notFound();
  const roster = await Employee.find({ _id: { $in: group.memberIds }, deletedAt: null })
    .select('name rank milId seniorityId qualifications.class qualifications.specialty')
    .collation({ locale: 'ar', numericOrdering: true }).sort({ milId: 1, _id: 1 }).lean();
  res.json({ _id: group._id, name: group.name, description: group.description, members: roster, memberCount: roster.length });
}

export async function createGroup(req, res) {
  const group = await Group.create({ ...metadata(req.body), memberIds: await members(req.body.memberIds ?? []) });
  res.status(201).json({ _id: group._id, name: group.name, description: group.description });
}

export async function editGroup(req, res) {
  await updateActive(req.params.id, { $set: metadata(req.body) });
  res.sendStatus(204);
}

export async function deleteGroup(req, res) {
  await updateActive(req.params.id, { $set: { deletedAt: new Date() } });
  res.sendStatus(204);
}

export async function addMembers(req, res) {
  const filter = activeGroup(req.params.id);
  if (!await Group.exists(filter)) throw notFound();
  await updateActive(req.params.id, { $addToSet: { memberIds: { $each: await members(req.body?.memberIds) } } });
  res.sendStatus(204);
}

export async function removeMember(req, res) {
  if (!isId(req.params.employeeId)) throw error(400, 'معرّف الموظف غير صحيح');
  await updateActive(req.params.id, { $pull: { memberIds: req.params.employeeId } });
  res.sendStatus(204);
}

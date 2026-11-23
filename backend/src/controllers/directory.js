import { Employee, RANKS, GOVERNORATES, COLLEGES, DEFAULT_MILITARY_QUALIFICATION, MILITARY_QUALIFICATION_LABELS } from '../models/employee.js';
import { travelDay, travelUnlock } from '../services/travel-policy.js';

const fields = {
  rank: 'rank', governorate: 'social.governorate', college: 'qualifications.college',
  class: 'qualifications.class', specialty: 'qualifications.specialty',
};
const flags = ['arkan', 'naserAcademy', 'msc', 'phd'];
const sortFields = { rank: 'rankOrder', name: 'name', milId: 'milId', seniorityId: 'seniorityId', promotion: 'dates.latestPromotion' };
const projection = { rank: 1, name: 1, milId: 1, seniorityId: 1, 'dates.latestPromotion': 1, 'qualifications.class': 1, 'qualifications.specialty': 1 };
const badQuery = () => Object.assign(new Error('خيارات البحث أو الفترة غير صالحة'), { status: 400 });

function string(value, fallback = '') {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || value.length > 200) throw badQuery();
  return value.trim();
}

function values(value) {
  return (Array.isArray(value) ? value : [value]).map(item => string(item)).filter(Boolean);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const digits = ['0123456789', '٠١٢٣٤٥٦٧٨٩', '۰۱۲۳۴۵۶۷۸۹'];

export function directoryFilter(query) {
  const filter = { deletedAt: null };
  const search = string(query.q);
  if (search) {
    const name = new RegExp(escapeRegex(search).replace(/\s+/g, '\\s+'), 'i');
    const id = new RegExp([...search].map(character => {
      const alphabet = digits.find(set => set.includes(character));
      if (!alphabet) return escapeRegex(character);
      const index = alphabet.indexOf(character);
      return '[' + digits.map(set => set[index]).join('') + ']';
    }).join(''), 'i');
    filter.$or = [{ name }, { milId: id }, { seniorityId: id }];
  }
  for (const [key, path] of Object.entries(fields)) {
    const selected = values(query[key]);
    if (!selected.length) continue;
    if (key === 'class' && selected.some(value => !/^\d+(\.\d+)?$/.test(value) || !Number.isFinite(Number(value)))) throw badQuery();
    filter[path] = { $in: key === 'class' ? selected.map(Number) : selected };
  }
  for (const key of flags) {
    const value = string(query[key]);
    if (!value) continue;
    if (!['true', 'false'].includes(value)) throw badQuery();
    filter['qualifications.' + key] = value === 'true' ? true : { $ne: true };
  }
  const militaryQualifications = values(query.highest_mil_qualification);
  if (militaryQualifications.length) {
    if (militaryQualifications.some(value => !MILITARY_QUALIFICATION_LABELS.includes(value))) throw badQuery();
    if (militaryQualifications.includes(DEFAULT_MILITARY_QUALIFICATION)) militaryQualifications.push(null);
    filter['qualifications.highest_mil_qualification'] = { $in: militaryQualifications };
  }
  const travelBlock = string(query.travelBlock);
  if (travelBlock) {
    if (!['true', 'false'].includes(travelBlock)) throw badQuery();
    const today = travelDay();
    const tomorrow = new Date(today);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    // For records awaiting backfill, find the first arrival day whose anniversary is after today.
    const cutoff = new Date(today);
    cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 1);
    if (today.getUTCMonth() === 1 && today.getUTCDate() === 29) cutoff.setUTCDate(0);
    while (travelUnlock([{ to: cutoff }]) <= today) cutoff.setUTCDate(cutoff.getUTCDate() + 1);
    const blocked = [
      { travelUnlock: { $gt: today } },
      { travel: { $elemMatch: { from: { $ne: null, $lt: tomorrow }, to: null } } },
      { travelUnlock: { $exists: false }, 'travel.to': { $gte: cutoff } },
    ];
    filter.$and = [travelBlock === 'true' ? { $or: blocked } : { $nor: blocked }];
  }
  return filter;
}

export function activityFilter(query, now = new Date()) {
  const range = string(query.range, 'day');
  if (!['day', 'week', 'custom'].includes(range)) throw badQuery();
  const types = query.type === undefined ? ['created', 'modified'] : values(query.type);
  if (!types.length || types.some(type => !['created', 'modified'].includes(type))) throw badQuery();
  const timestamp = value => {
    const input = string(value);
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(input)) throw badQuery();
    const date = new Date(input);
    if (!Number.isFinite(date.valueOf())) throw badQuery();
    return date;
  };
  const start = range === 'custom' ? timestamp(query.from) : new Date(now - (range === 'week' ? 7 : 1) * 86400000);
  const end = range === 'custom' ? timestamp(query.to) : now;
  if (start >= end) throw badQuery();
  const bounds = { $gte: start, $lt: end };
  const conditions = [];
  if (types.includes('created')) conditions.push({ createdAt: bounds });
  if (types.includes('modified')) conditions.push({
    updatedAt: bounds, $expr: { $gt: ['$updatedAt', '$createdAt'] },
  });
  return { deletedAt: null, $or: conditions };
}

async function pageResults(filter, query, activity = false) {
  const page = Number(string(query.page, '1'));
  const sort = string(query.sort, 'milId');
  const direction = string(query.direction, sort === 'rank' ? 'desc' : 'asc');
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000000 ||
      !Object.hasOwn(sortFields, sort) || !['asc', 'desc'].includes(direction)) throw badQuery();
  const field = sortFields[sort];
  const pageSize = 25;
  const pipeline = [{ $match: filter }];
  if (sort === 'rank') {
    pipeline.push({ $set: { rankOrder: { $switch: {
      branches: RANKS.map(({ label, weight }) => ({ case: { $eq: ['$rank', label] }, then: weight })),
      default: null,
    } } } });
  }
  pipeline.push(
    { $set: { sortMissing: { $in: [{ $ifNull: ['$' + field, ''] }, ['']] } } },
    { $sort: { sortMissing: 1, [field]: direction === 'asc' ? 1 : -1, ...(field === 'milId' ? {} : { milId: 1 }), _id: 1 } },
    { $facet: {
      items: [
        { $skip: (page - 1) * pageSize }, { $limit: pageSize },
        { $project: activity ? { ...projection, createdAt: 1, updatedAt: 1 } : projection },
      ],
      count: [{ $count: 'total' }],
    } },
  );
  const [result] = await Employee.aggregate(pipeline).collation({ locale: 'ar', numericOrdering: true });
  return { items: result.items, total: result.count[0]?.total ?? 0, page, pageSize };
}

export async function listDirectory(req, res) {
  res.json(await pageResults(directoryFilter(req.query), req.query));
}

export async function listActivity(req, res) {
  res.json(await pageResults(activityFilter(req.query), { page: req.query.page }, true));
}

export async function directoryChoices(req, res) {
  const filter = { deletedAt: null };
  const [classes, specialties] = await Promise.all([
    Employee.distinct(fields.class, filter), Employee.distinct(fields.specialty, filter),
  ]);
  res.json({
    rank: RANKS.map(({ label }) => label), governorate: GOVERNORATES, college: COLLEGES,
    class: classes.filter(Number.isFinite).sort((a, b) => a - b),
    specialty: specialties.filter(Boolean).sort((a, b) => a.localeCompare(b, 'ar')),
    highest_mil_qualification: MILITARY_QUALIFICATION_LABELS,
  });
}

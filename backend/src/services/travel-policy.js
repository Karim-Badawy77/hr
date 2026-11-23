const cairoDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function travelDay(now = new Date()) {
  return new Date(cairoDate.format(now) + 'T00:00:00.000Z');
}

function dateOnly(date) {
  return new Date(date.toISOString().slice(0, 10) + 'T00:00:00.000Z');
}

export function travelUnlock(travel) {
  let latest = null;
  for (const { to } of travel) {
    if (to && (!latest || to > latest)) latest = to;
  }
  if (!latest) return null;
  const unlock = dateOnly(latest);
  const month = unlock.getUTCMonth();
  unlock.setUTCFullYear(unlock.getUTCFullYear() + 1);
  if (unlock.getUTCMonth() !== month) unlock.setUTCDate(0);
  return unlock;
}

export function validateTravelAssignments(travel, previous = [], today = travelDay()) {
  const previousById = new Map(previous.map(item => [String(item._id), item]));
  for (const trip of travel) {
    const prior = previousById.get(String(trip._id));
    const departure = trip.from && dateOnly(trip.from);
    const arrival = trip.to && dateOnly(trip.to);
    if (prior && prior.from?.getTime() === trip.from?.getTime() &&
        prior.to?.getTime() === trip.to?.getTime()) continue;
    if (arrival && (arrival > today || (departure && arrival < departure))) {
      throw Object.assign(new Error('تاريخ الوصول الفعلي غير صالح'), { status: 400 });
    }
    if (arrival) continue;
    if (!departure) {
      throw Object.assign(new Error('يرجى إدخال تاريخ مغادرة المأمورية'), { status: 400 });
    }
    const others = travel.filter(item => item !== trip);
    const unlock = travelUnlock(others);
    const overlaps = others.some(item => !item.to && item.from && dateOnly(item.from) <= departure);
    if (overlaps || (unlock && unlock > departure)) {
      throw Object.assign(new Error('لا يمكن تسجيل المأمورية خلال فترة حظر السفر'), { status: 409 });
    }
  }
}

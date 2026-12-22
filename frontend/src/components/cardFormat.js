export function digits(value) {
  return String(value ?? '').replace(/\d/g, n => '٠١٢٣٤٥٦٧٨٩'[n]);
}

export function cardDate(value) {
  return digits(String(value ?? '').split('T')[0]
    .replace(/^(\d{2})\/(\d{4})$/, '$2/$1').replaceAll('-', '/'));
}

export function duration(value, today = new Date()) {
  const start = new Date(value);
  if (!value || !Number.isFinite(+start)) return ['', ''];
  const months = (today.getFullYear() - start.getUTCFullYear()) * 12
    + today.getMonth() - start.getUTCMonth() - Number(today.getDate() < start.getUTCDate());
  return months < 0 ? ['', ''] : [digits(months % 12), digits(Math.floor(months / 12))];
}

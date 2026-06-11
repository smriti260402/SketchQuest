function toDateOnly(date = new Date()) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

function formatDateKey(date) {
  return toDateOnly(date).toISOString().slice(0, 10);
}

function daysBetween(dateA, dateB) {
  const a = toDateOnly(dateA).getTime();
  const b = toDateOnly(dateB).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

function yesterday(date = new Date()) {
  const d = toDateOnly(date);
  d.setUTCDate(d.getUTCDate() - 1);
  return d;
}

function dateFromKey(key) {
  const d = new Date(`${key}T00:00:00.000Z`);
  return toDateOnly(d);
}

module.exports = { toDateOnly, formatDateKey, daysBetween, yesterday, dateFromKey };

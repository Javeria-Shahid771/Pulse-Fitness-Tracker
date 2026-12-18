exports.startOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
exports.endOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
};
// Weeks start on Monday
exports.startOfWeek = (d = new Date()) => {
  const x = exports.startOfDay(d);
  const day = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - day);
  return x;
};
exports.addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
exports.key = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
// Parses 'YYYY-MM-DD' as a local day boundary (start or end); other strings pass through Date()
exports.parseDay = (s, end = false) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s + (end ? 'T23:59:59.999' : 'T00:00:00'));
  const d = new Date(s);
  if (end) d.setHours(23, 59, 59, 999);
  return d;
};

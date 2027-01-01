// Keep history requests bounded before reaching the database.
function historyLimit(value) {
  if (value === undefined) return 100;
  if (typeof value !== "string" || !/^[0-9]+$/.test(value)) return null;
  const limit = Number(value);
  return Number.isSafeInteger(limit) && limit >= 1 && limit <= 1000 ? limit : null;
}
module.exports = { historyLimit };

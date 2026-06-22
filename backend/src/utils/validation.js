// Validate & parse integer route param / id
function parseId(val) {
  const n = parseInt(val, 10);
  return isNaN(n) ? null : n;
}

// Validate month (1-12) and year (2000-2100)
function validateMonthYear(month, year) {
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);
  if (isNaN(m) || isNaN(y) || m < 1 || m > 12 || y < 2000 || y > 2100) return null;
  return { m, y };
}

// Validate a positive finite amount, returns null if invalid
function parseAmount(val) {
  const n = parseFloat(val);
  return isNaN(n) || !isFinite(n) || n <= 0 ? null : n;
}

module.exports = { parseId, validateMonthYear, parseAmount };

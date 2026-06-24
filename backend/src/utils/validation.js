const prisma = require('../prisma');

const VALID_TYPES = ['income', 'expense'];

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
  const n = Number(val);
  return isNaN(n) || !isFinite(n) || n <= 0 ? null : n;
}

// Start/end-of-month Date range for a given year/month (1-12), in UTC to
// match dates parsed from "YYYY-MM-DD" strings (which are UTC midnight)
function monthRange(year, month) {
  return {
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 0, 23, 59, 59)),
  };
}

// Fetch a record by id scoped to the owning user, or null if missing/not owned
async function findOwnedOrNull(model, id, userId) {
  return prisma[model].findFirst({ where: { id, userId } });
}

// Parse + verify a categoryId belongs to userId (and optionally matches expectedType);
// returns the numeric id or null
async function verifyCategoryOwnership(categoryId, userId, expectedType) {
  const catId = parseId(categoryId);
  if (!catId) return null;
  const category = await prisma.category.findFirst({ where: { id: catId, userId } });
  if (!category) return null;
  if (expectedType && category.type !== expectedType) return null;
  return catId;
}

// Wrap an async route handler so thrown/rejected errors reach Express's error middleware
function asyncHandler(fn) {
  return (req, res, next) => fn(req, res, next).catch(next);
}

module.exports = {
  VALID_TYPES,
  parseId,
  validateMonthYear,
  parseAmount,
  monthRange,
  findOwnedOrNull,
  verifyCategoryOwnership,
  asyncHandler,
};

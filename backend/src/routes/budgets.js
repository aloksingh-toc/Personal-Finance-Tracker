const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');
const {
  parseId, validateMonthYear, parseAmount, monthRange,
  findOwnedOrNull, verifyCategoryOwnership, asyncHandler,
} = require('../utils/validation');

// Get budgets for a month/year
router.get('/', auth, asyncHandler(async (req, res) => {
  const range = validateMonthYear(req.query.month, req.query.year);
  if (!range) return res.status(400).json({ message: 'Invalid month or year' });
  const { m: month, y: year } = range;

  const budgets = await prisma.budget.findMany({
    where: { userId: req.userId, month, year },
    include: { category: true },
  });

  // Attach spent amount for each budget
  const { start, end } = monthRange(year, month);
  const result = await Promise.all(
    budgets.map(async (b) => {
      const agg = await prisma.transaction.aggregate({
        where: {
          userId: req.userId,
          categoryId: b.categoryId,
          type: 'expense',
          date: { gte: start, lte: end },
        },
        _sum: { amount: true },
      });
      return { ...b, spent: agg._sum.amount || 0 };
    })
  );
  res.json(result);
}));

// Create or update budget
router.post('/', auth, asyncHandler(async (req, res) => {
  const { amount, month, year, categoryId } = req.body;
  if (!amount || !month || !year || !categoryId)
    return res.status(400).json({ message: 'All fields required' });

  const range = validateMonthYear(month, year);
  if (!range) return res.status(400).json({ message: 'Invalid month or year' });

  const parsedAmount = parseAmount(amount);
  if (parsedAmount === null)
    return res.status(400).json({ message: 'amount must be a positive number' });

  // FIX: Verify categoryId belongs to req.userId and is an expense category
  // (same IDOR class as VULN-01; budgets only make sense for expenses)
  const catId = await verifyCategoryOwnership(categoryId, req.userId, 'expense');
  if (!catId) return res.status(400).json({ message: 'Invalid category' });

  const budget = await prisma.budget.upsert({
    where: {
      userId_categoryId_month_year: {
        userId: req.userId,
        categoryId: catId,
        month: range.m,
        year: range.y,
      },
    },
    update: { amount: parsedAmount },
    create: {
      amount: parsedAmount,
      month: range.m,
      year: range.y,
      userId: req.userId,
      categoryId: catId,
    },
    include: { category: true },
  });
  res.json(budget);
}));

// Delete budget
router.delete('/:id', auth, asyncHandler(async (req, res) => {
  const budgetId = parseId(req.params.id);
  if (!budgetId) return res.status(400).json({ message: 'Invalid id' });

  const existing = await findOwnedOrNull('budget', budgetId, req.userId);
  if (!existing) return res.status(404).json({ message: 'Not found' });

  await prisma.budget.delete({ where: { id: budgetId } });
  res.json({ message: 'Deleted' });
}));

module.exports = router;

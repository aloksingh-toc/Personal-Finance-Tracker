const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');
const { parseId, validateMonthYear, parseAmount } = require('../utils/validation');

// Get budgets for a month/year
router.get('/', auth, async (req, res) => {
  try {
    const range = validateMonthYear(req.query.month, req.query.year);
    if (!range) return res.status(400).json({ message: 'Invalid month or year' });
    const { m: month, y: year } = range;

    const budgets = await prisma.budget.findMany({
      where: { userId: req.userId, month, year },
      include: { category: true },
    });

    // Attach spent amount for each budget
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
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
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create or update budget
router.post('/', auth, async (req, res) => {
  try {
    const { amount, month, year, categoryId } = req.body;
    if (!amount || !month || !year || !categoryId)
      return res.status(400).json({ message: 'All fields required' });

    const range = validateMonthYear(month, year);
    if (!range) return res.status(400).json({ message: 'Invalid month or year' });

    const parsedAmount = parseAmount(amount);
    if (parsedAmount === null)
      return res.status(400).json({ message: 'amount must be a positive number' });

    const catId = parseId(categoryId);
    if (!catId) return res.status(400).json({ message: 'Invalid categoryId' });

    // FIX: Verify categoryId belongs to req.userId (same IDOR class as VULN-01)
    const category = await prisma.category.findFirst({
      where: { id: catId, userId: req.userId },
    });
    if (!category) return res.status(400).json({ message: 'Invalid category' });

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
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete budget
router.delete('/:id', auth, async (req, res) => {
  try {
    const budgetId = parseId(req.params.id);
    if (!budgetId) return res.status(400).json({ message: 'Invalid id' });

    const existing = await prisma.budget.findFirst({
      where: { id: budgetId, userId: req.userId },
    });
    if (!existing) return res.status(404).json({ message: 'Not found' });

    await prisma.budget.delete({ where: { id: budgetId } });
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

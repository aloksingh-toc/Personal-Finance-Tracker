const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');

// Get budgets for a month/year
router.get('/', auth, async (req, res) => {
  try {
    const { month, year } = req.query;
    const budgets = await prisma.budget.findMany({
      where: {
        userId: req.userId,
        month: parseInt(month),
        year: parseInt(year),
      },
      include: { category: true },
    });

    // Attach spent amount for each budget
    const result = await Promise.all(
      budgets.map(async (b) => {
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0, 23, 59, 59);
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

    const budget = await prisma.budget.upsert({
      where: {
        userId_categoryId_month_year: {
          userId: req.userId,
          categoryId: parseInt(categoryId),
          month: parseInt(month),
          year: parseInt(year),
        },
      },
      update: { amount: parseFloat(amount) },
      create: {
        amount: parseFloat(amount),
        month: parseInt(month),
        year: parseInt(year),
        userId: req.userId,
        categoryId: parseInt(categoryId),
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
    const existing = await prisma.budget.findFirst({
      where: { id: parseInt(req.params.id), userId: req.userId },
    });
    if (!existing) return res.status(404).json({ message: 'Not found' });

    await prisma.budget.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

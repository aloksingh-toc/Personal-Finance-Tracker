const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');

const VALID_TYPES = ['income', 'expense'];

// Helper: validate & parse integer param
function parseId(val) {
  const n = parseInt(val, 10);
  return isNaN(n) ? null : n;
}

// Helper: validate month (1–12) and year (2000–2100)
function validateMonthYear(month, year) {
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);
  if (isNaN(m) || isNaN(y) || m < 1 || m > 12 || y < 2000 || y > 2100) return null;
  return { m, y };
}

// GET /transactions
router.get('/', auth, async (req, res) => {
  try {
    const { month, year, type, categoryId, limit } = req.query;
    const where = { userId: req.userId };

    if (type) {
      if (!VALID_TYPES.includes(type))
        return res.status(400).json({ message: 'Invalid type' });
      where.type = type;
    }

    if (categoryId) {
      const catId = parseId(categoryId);
      if (!catId) return res.status(400).json({ message: 'Invalid categoryId' });
      where.categoryId = catId;
    }

    if (month && year) {
      const range = validateMonthYear(month, year);
      if (!range) return res.status(400).json({ message: 'Invalid month or year' });
      where.date = {
        gte: new Date(range.y, range.m - 1, 1),
        lte: new Date(range.y, range.m, 0, 23, 59, 59),
      };
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { date: 'desc' },
      take: limit ? Math.min(parseInt(limit, 10) || 50, 100) : undefined,
    });
    res.json(transactions);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /transactions
router.post('/', auth, async (req, res) => {
  try {
    const { title, amount, type, date, note, categoryId } = req.body;

    // Required field validation
    if (!title || amount === undefined || !type || !categoryId)
      return res.status(400).json({ message: 'Required fields missing' });

    // Validate type
    if (!VALID_TYPES.includes(type))
      return res.status(400).json({ message: 'type must be income or expense' });

    // Validate amount
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || !isFinite(parsedAmount) || parsedAmount <= 0)
      return res.status(400).json({ message: 'amount must be a positive number' });

    // FIX VULN-01: Verify categoryId belongs to req.userId
    const catId = parseId(categoryId);
    if (!catId) return res.status(400).json({ message: 'Invalid categoryId' });

    const category = await prisma.category.findFirst({
      where: { id: catId, userId: req.userId },
    });
    if (!category) return res.status(400).json({ message: 'Invalid category' });

    const transaction = await prisma.transaction.create({
      data: {
        title: String(title).trim(),
        amount: parsedAmount,
        type,
        date: date ? new Date(date) : new Date(),
        note: note ? String(note).trim() : null,
        userId: req.userId,
        categoryId: catId,
      },
      include: { category: true },
    });
    res.status(201).json(transaction);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /transactions/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const txId = parseId(req.params.id);
    if (!txId) return res.status(400).json({ message: 'Invalid id' });

    const existing = await prisma.transaction.findFirst({
      where: { id: txId, userId: req.userId },
    });
    if (!existing) return res.status(404).json({ message: 'Not found' });

    const { title, amount, type, date, note, categoryId } = req.body;

    // Validate type
    if (type && !VALID_TYPES.includes(type))
      return res.status(400).json({ message: 'type must be income or expense' });

    // Validate amount
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || !isFinite(parsedAmount) || parsedAmount <= 0)
      return res.status(400).json({ message: 'amount must be a positive number' });

    // FIX VULN-01: Verify new categoryId belongs to req.userId
    const catId = parseId(categoryId);
    if (!catId) return res.status(400).json({ message: 'Invalid categoryId' });

    const category = await prisma.category.findFirst({
      where: { id: catId, userId: req.userId },
    });
    if (!category) return res.status(400).json({ message: 'Invalid category' });

    const updated = await prisma.transaction.update({
      where: { id: txId },
      data: {
        title: String(title).trim(),
        amount: parsedAmount,
        type,
        date: date ? new Date(date) : existing.date,
        note: note ? String(note).trim() : null,
        categoryId: catId,
      },
      include: { category: true },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /transactions/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const txId = parseId(req.params.id);
    if (!txId) return res.status(400).json({ message: 'Invalid id' });

    const existing = await prisma.transaction.findFirst({
      where: { id: txId, userId: req.userId },
    });
    if (!existing) return res.status(404).json({ message: 'Not found' });

    await prisma.transaction.delete({ where: { id: txId } });
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /transactions/summary — FIX VULN-03: Validate month/year
router.get('/summary', auth, async (req, res) => {
  try {
    const { month, year } = req.query;

    // Validate before constructing Date objects
    const range = validateMonthYear(month, year);
    if (!range) return res.status(400).json({ message: 'Invalid month or year' });

    const start = new Date(range.y, range.m - 1, 1);
    const end = new Date(range.y, range.m, 0, 23, 59, 59);

    const transactions = await prisma.transaction.findMany({
      where: { userId: req.userId, date: { gte: start, lte: end } },
      include: { category: true },
    });

    const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    const byCategory = {};
    transactions.forEach(t => {
      if (t.type === 'expense') {
        const key = t.category.name;
        byCategory[key] = (byCategory[key] || 0) + t.amount;
      }
    });

    res.json({ income, expense, balance: income - expense, byCategory });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

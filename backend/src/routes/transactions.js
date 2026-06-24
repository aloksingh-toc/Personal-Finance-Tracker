const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');
const {
  parseId, validateMonthYear, parseAmount, monthRange,
  findOwnedOrNull, verifyCategoryOwnership, asyncHandler, VALID_TYPES,
} = require('../utils/validation');

// GET /transactions
router.get('/', auth, asyncHandler(async (req, res) => {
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
    const { start, end } = monthRange(range.y, range.m);
    where.date = { gte: start, lte: end };
  }

  const transactions = await prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: { date: 'desc' },
    take: limit ? Math.min(parseInt(limit, 10) || 50, 100) : undefined,
  });
  res.json(transactions);
}));

// POST /transactions
router.post('/', auth, asyncHandler(async (req, res) => {
  const { title, amount, type, date, note, categoryId } = req.body;

  // Required field validation
  if (!title || amount === undefined || !type || !categoryId)
    return res.status(400).json({ message: 'Required fields missing' });

  // Validate type
  if (!VALID_TYPES.includes(type))
    return res.status(400).json({ message: 'type must be income or expense' });

  // Validate amount
  const parsedAmount = parseAmount(amount);
  if (parsedAmount === null)
    return res.status(400).json({ message: 'amount must be a positive number' });

  // FIX VULN-01: Verify categoryId belongs to req.userId
  const catId = await verifyCategoryOwnership(categoryId, req.userId);
  if (!catId) return res.status(400).json({ message: 'Invalid category' });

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
}));

// PUT /transactions/:id
router.put('/:id', auth, asyncHandler(async (req, res) => {
  const txId = parseId(req.params.id);
  if (!txId) return res.status(400).json({ message: 'Invalid id' });

  const existing = await findOwnedOrNull('transaction', txId, req.userId);
  if (!existing) return res.status(404).json({ message: 'Not found' });

  const { title, amount, type, date, note, categoryId } = req.body;

  // Validate required fields
  if (!title)
    return res.status(400).json({ message: 'title is required' });

  // Validate type
  if (type && !VALID_TYPES.includes(type))
    return res.status(400).json({ message: 'type must be income or expense' });

  // Validate amount
  const parsedAmount = parseAmount(amount);
  if (parsedAmount === null)
    return res.status(400).json({ message: 'amount must be a positive number' });

  // FIX VULN-01: Verify new categoryId belongs to req.userId
  const catId = await verifyCategoryOwnership(categoryId, req.userId);
  if (!catId) return res.status(400).json({ message: 'Invalid category' });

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
}));

// DELETE /transactions/:id
router.delete('/:id', auth, asyncHandler(async (req, res) => {
  const txId = parseId(req.params.id);
  if (!txId) return res.status(400).json({ message: 'Invalid id' });

  const existing = await findOwnedOrNull('transaction', txId, req.userId);
  if (!existing) return res.status(404).json({ message: 'Not found' });

  await prisma.transaction.delete({ where: { id: txId } });
  res.json({ message: 'Deleted' });
}));

// GET /transactions/summary — FIX VULN-03: Validate month/year
router.get('/summary', auth, asyncHandler(async (req, res) => {
  const { month, year } = req.query;

  // Validate before constructing Date objects
  const range = validateMonthYear(month, year);
  if (!range) return res.status(400).json({ message: 'Invalid month or year' });
  const { start, end } = monthRange(range.y, range.m);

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
}));

module.exports = router;

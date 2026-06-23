const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');
const { parseId, findOwnedOrNull, asyncHandler, VALID_TYPES } = require('../utils/validation');

// Get all categories
router.get('/', auth, asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({
    where: { userId: req.userId },
    orderBy: { name: 'asc' },
  });
  res.json(categories);
}));

// Create category
router.post('/', auth, asyncHandler(async (req, res) => {
  const { name, type, color, icon } = req.body;
  if (!name || !type)
    return res.status(400).json({ message: 'Name and type are required' });
  if (!VALID_TYPES.includes(type))
    return res.status(400).json({ message: 'type must be income or expense' });

  const category = await prisma.category.create({
    data: { name, type, color: color || '#6366f1', icon: icon || '💰', userId: req.userId },
  });
  res.status(201).json(category);
}));

// Update category
router.put('/:id', auth, asyncHandler(async (req, res) => {
  const catId = parseId(req.params.id);
  if (!catId) return res.status(400).json({ message: 'Invalid id' });

  const { name, color, icon, type } = req.body;
  if (type && !VALID_TYPES.includes(type))
    return res.status(400).json({ message: 'type must be income or expense' });

  const category = await findOwnedOrNull('category', catId, req.userId);
  if (!category) return res.status(404).json({ message: 'Category not found' });

  const updated = await prisma.category.update({
    where: { id: catId },
    data: { name, color, icon },
  });
  res.json(updated);
}));

// Delete category
router.delete('/:id', auth, asyncHandler(async (req, res) => {
  const catId = parseId(req.params.id);
  if (!catId) return res.status(400).json({ message: 'Invalid id' });

  const category = await findOwnedOrNull('category', catId, req.userId);
  if (!category) return res.status(404).json({ message: 'Category not found' });

  await prisma.category.delete({ where: { id: catId } });
  res.json({ message: 'Deleted' });
}));

module.exports = router;

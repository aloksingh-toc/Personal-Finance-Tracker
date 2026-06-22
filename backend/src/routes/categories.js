const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');
const { parseId } = require('../utils/validation');

// Get all categories
router.get('/', auth, async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { userId: req.userId },
      orderBy: { name: 'asc' },
    });
    res.json(categories);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create category
router.post('/', auth, async (req, res) => {
  try {
    const { name, type, color, icon } = req.body;
    if (!name || !type)
      return res.status(400).json({ message: 'Name and type are required' });

    const category = await prisma.category.create({
      data: { name, type, color: color || '#6366f1', icon: icon || '💰', userId: req.userId },
    });
    res.status(201).json(category);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update category
router.put('/:id', auth, async (req, res) => {
  try {
    const catId = parseId(req.params.id);
    if (!catId) return res.status(400).json({ message: 'Invalid id' });

    const { name, color, icon } = req.body;
    const category = await prisma.category.findFirst({
      where: { id: catId, userId: req.userId },
    });
    if (!category) return res.status(404).json({ message: 'Category not found' });

    const updated = await prisma.category.update({
      where: { id: catId },
      data: { name, color, icon },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete category
router.delete('/:id', auth, async (req, res) => {
  try {
    const catId = parseId(req.params.id);
    if (!catId) return res.status(400).json({ message: 'Invalid id' });

    const category = await prisma.category.findFirst({
      where: { id: catId, userId: req.userId },
    });
    if (!category) return res.status(404).json({ message: 'Category not found' });

    await prisma.category.delete({ where: { id: catId } });
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

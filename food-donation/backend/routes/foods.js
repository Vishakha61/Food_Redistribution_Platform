const express = require('express');
const multer = require('multer');
const path = require('path');
const { Foods, Requests } = require('../models/db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// Multer config for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    cb(null, allowed.test(path.extname(file.originalname).toLowerCase()));
  }
});

// GET /api/foods - All available food listings (public)
router.get('/', (req, res) => {
  const foods = Foods.findAll().filter(f => f.status === 'available');
  res.json(foods);
});

// GET /api/foods/all - All foods (authenticated)
router.get('/all', authenticate, (req, res) => {
  if (req.user.role === 'donor') {
    return res.json(Foods.findByDonor(req.user.id));
  }
  res.json(Foods.findAll());
});

// GET /api/foods/:id
router.get('/:id', (req, res) => {
  const food = Foods.findById(req.params.id);
  if (!food) return res.status(404).json({ error: 'Food not found' });
  res.json(food);
});

// POST /api/foods - Donor creates a listing
router.post('/', authenticate, requireRole('donor'), upload.single('image'), (req, res) => {
  try {
    const { name, quantity, unit, expiry, location, description, category } = req.body;
    if (!name || !quantity || !expiry || !location) {
      return res.status(400).json({ error: 'name, quantity, expiry, and location are required' });
    }

    const food = Foods.create({
      name,
      quantity: parseInt(quantity),
      unit: unit || 'servings',
      expiry,
      location,
      description: description || '',
      category: category || 'Other',
      donorId: req.user.id,
      donorName: req.user.name,
      image: req.file ? `/uploads/${req.file.filename}` : null,
    });

    res.status(201).json({ message: 'Food listing created', food });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create listing' });
  }
});

// PUT /api/foods/:id - Donor updates their listing
router.put('/:id', authenticate, requireRole('donor'), upload.single('image'), (req, res) => {
  const food = Foods.findById(req.params.id);
  if (!food) return res.status(404).json({ error: 'Food not found' });
  if (food.donorId !== req.user.id) return res.status(403).json({ error: 'Not your listing' });

  const updates = { ...req.body };
  if (req.file) updates.image = `/uploads/${req.file.filename}`;
  if (updates.quantity) updates.quantity = parseInt(updates.quantity);

  const updated = Foods.update(req.params.id, updates);
  res.json({ message: 'Listing updated', food: updated });
});

// DELETE /api/foods/:id - Donor deletes their listing
router.delete('/:id', authenticate, requireRole('donor'), (req, res) => {
  const food = Foods.findById(req.params.id);
  if (!food) return res.status(404).json({ error: 'Food not found' });
  if (food.donorId !== req.user.id) return res.status(403).json({ error: 'Not your listing' });

  Foods.delete(req.params.id);
  res.json({ message: 'Listing deleted' });
});

module.exports = router;
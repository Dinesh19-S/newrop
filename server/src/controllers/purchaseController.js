import Purchase from '../models/Purchase.js';
import mongoose from 'mongoose';

export const createPurchase = async (req, res) => {
  const { base, equipmentType, quantity, purchasedAt, note } = req.body;

  // Validate required fields
  if (!base || !mongoose.Types.ObjectId.isValid(base)) {
    return res.status(400).json({ error: 'Invalid or missing base.' });
  }
  if (!equipmentType || !mongoose.Types.ObjectId.isValid(equipmentType)) {
    return res.status(400).json({ error: 'Invalid or missing equipmentType.' });
  }
  if (!quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be greater than zero.' });
  }
  if (!req.user || !req.user._id) {
    return res.status(401).json({ error: 'Unauthorized: user not found.' });
  }

  try {
    const doc = await Purchase.create({
      base,
      equipmentType,
      quantity,
      purchasedAt,
      note,
      createdBy: req.user._id
    });
    res.status(201).json(doc);
  } catch (err) {
    console.error('Purchase creation error:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
};

export const getPurchases = async (req, res) => {
  const { start, end, base, equipmentType } = req.query;
  const q = {};
  if (base) q.base = base;
  if (equipmentType) q.equipmentType = equipmentType;
  if (start || end) q.purchasedAt = {};
  if (start) q.purchasedAt.$gte = new Date(start);
  if (end) q.purchasedAt.$lte = new Date(end);
  const items = await Purchase.find(q)
    .populate('base equipmentType createdBy')
    .sort('-purchasedAt');
  res.json(items);
};

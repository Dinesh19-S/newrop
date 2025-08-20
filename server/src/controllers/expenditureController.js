import Expenditure from '../models/Expenditure.js';
import mongoose from 'mongoose';

export const createExpenditure = async (req, res) => {
  const { base, equipmentType, quantity, expendedBy, expendedAt, note } = req.body;

  // Validate required fields
  if (!base || !mongoose.Types.ObjectId.isValid(base)) {
    return res.status(400).json({ error: 'Invalid or missing base.' });
  }
  if (!equipmentType || !mongoose.Types.ObjectId.isValid(equipmentType)) {
    return res.status(400).json({ error: 'Invalid or missing equipmentType.' });
  }
  if (!expendedBy || !mongoose.Types.ObjectId.isValid(expendedBy)) {
    return res.status(400).json({ error: 'Invalid or missing expendedBy.' });
  }
  if (!quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be greater than zero.' });
  }
  if (!req.user || !req.user._id) {
    return res.status(401).json({ error: 'Unauthorized: user not found.' });
  }

  try {
    const doc = await Expenditure.create({
      base,
      equipmentType,
      quantity,
      expendedBy,
      expendedAt,
      note,
      createdBy: req.user._id
    });
    res.status(201).json(doc);
  } catch (err) {
    console.error('Expenditure creation error:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
};

export const getExpenditures = async (req, res) => {
  const { start, end, base, equipmentType } = req.query;
  const q = {};
  if (base) q.base = base;
  if (equipmentType) q.equipmentType = equipmentType;
  if (start || end) q.expendedAt = {};
  if (start) q.expendedAt.$gte = new Date(start);
  if (end) q.expendedAt.$lte = new Date(end);
  const items = await Expenditure.find(q).populate('base equipmentType createdBy').sort('-expendedAt');
  res.json(items);
};

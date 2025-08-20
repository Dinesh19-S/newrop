import Transfer from '../models/Transfer.js';
import mongoose from 'mongoose';

export const createTransfer = async (req, res) => {
  const { fromBase, toBase, equipmentType, quantity, transferredAt, note } = req.body;

  // Validate required fields
  if (!fromBase || !mongoose.Types.ObjectId.isValid(fromBase)) {
    return res.status(400).json({ error: 'Invalid or missing fromBase.' });
  }
  if (!toBase || !mongoose.Types.ObjectId.isValid(toBase)) {
    return res.status(400).json({ error: 'Invalid or missing toBase.' });
  }
  if (fromBase.toString() === toBase.toString()) {
    return res.status(400).json({ message: 'fromBase and toBase must differ' });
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
    const doc = await Transfer.create({
      fromBase,
      toBase,
      equipmentType,
      quantity,
      transferredAt,
      note,
      createdBy: req.user._id
    });
    res.status(201).json(doc);
  } catch (err) {
    console.error('Transfer creation error:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
};

export const getTransfers = async (req, res) => {
  const { start, end, base, equipmentType } = req.query;
  const q = {};
  if (equipmentType) q.equipmentType = equipmentType;
  if (base) {
    q.$or = [{ fromBase: base }, { toBase: base }];
  }
  if (start || end) q.transferredAt = {};
  if (start) q.transferredAt.$gte = new Date(start);
  if (end) q.transferredAt.$lte = new Date(end);
  const items = await Transfer.find(q).populate('fromBase toBase equipmentType createdBy').sort('-transferredAt');
  res.json(items);
};

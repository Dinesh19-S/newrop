import Assignment from '../models/Assignment.js';
import mongoose from 'mongoose';

export const createAssignment = async (req, res) => {
  const { base, equipmentType, quantity, assignedTo, assignedAt, note } = req.body;

  // Validate required fields
  if (!base || !mongoose.Types.ObjectId.isValid(base)) {
    return res.status(400).json({ error: 'Invalid or missing base.' });
  }
  if (!equipmentType || !mongoose.Types.ObjectId.isValid(equipmentType)) {
    return res.status(400).json({ error: 'Invalid or missing equipmentType.' });
  }
  if (!assignedTo || !mongoose.Types.ObjectId.isValid(assignedTo)) {
    return res.status(400).json({ error: 'Invalid or missing assignedTo.' });
  }
  if (!quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be greater than zero.' });
  }
  if (!req.user || !req.user._id) {
    return res.status(401).json({ error: 'Unauthorized: user not found.' });
  }

  try {
    const doc = await Assignment.create({
      base,
      equipmentType,
      quantity,
      assignedTo,
      assignedAt,
      note,
      createdBy: req.user._id
    });
    res.status(201).json(doc);
  } catch (err) {
    console.error('Assignment creation error:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
};

export const getAssignments = async (req, res) => {
  const { start, end, base, equipmentType } = req.query;
  const q = {};
  if (base) q.base = base;
  if (equipmentType) q.equipmentType = equipmentType;
  if (start || end) q.assignedAt = {};
  if (start) q.assignedAt.$gte = new Date(start);
  if (end) q.assignedAt.$lte = new Date(end);
  const items = await Assignment.find(q)
    .populate('base equipmentType assignedTo createdBy')
    .sort('-assignedAt');
  res.json(items);
};

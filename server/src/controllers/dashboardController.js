import Purchase from '../models/Purchase.js';
import Transfer from '../models/Transfer.js';
import Assignment from '../models/Assignment.js';
import Expenditure from '../models/Expenditure.js';
import Equipment from '../models/Equipment.js';
import mongoose from "mongoose";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getDashboard = async (req, res) => {
  const { start, end, baseId, equipmentTypeId } = req.query;
  const startDate = start ? new Date(start) : new Date("1900-01-01");
  const endDate = end ? new Date(end) : new Date();

  const baseFilter = baseId && isValidObjectId(baseId) ? { base: baseId } : {};
  const typeFilter = equipmentTypeId ? { equipmentType: equipmentTypeId } : {};

  const sum = (docs, field = "quantity") =>
    docs.reduce((a, b) => a + (b[field] || 0), 0);

  // Purchases
  const purchasesBefore = await Purchase.find({
    ...baseFilter,
    ...typeFilter,
    purchasedAt: { $lt: startDate },
  });
  const purchasesInRange = await Purchase.find({
    ...baseFilter,
    ...typeFilter,
    purchasedAt: { $gte: startDate, $lte: endDate },
  });

  // Transfers (safe filter for baseId)
  const transferFilterIn = {
    ...(isValidObjectId(baseId) ? { toBase: baseId } : {}),
    ...(equipmentTypeId ? { equipmentType: equipmentTypeId } : {}),
  };
  const transferFilterOut = {
    ...(isValidObjectId(baseId) ? { fromBase: baseId } : {}),
    ...(equipmentTypeId ? { equipmentType: equipmentTypeId } : {}),
  };

  const transfersInBefore = await Transfer.find({
    ...transferFilterIn,
    transferredAt: { $lt: startDate },
  });
  const transfersOutBefore = await Transfer.find({
    ...transferFilterOut,
    transferredAt: { $lt: startDate },
  });

  const transfersInRange = await Transfer.find({
    ...transferFilterIn,
    transferredAt: { $gte: startDate, $lte: endDate },
  });
  const transfersOutRange = await Transfer.find({
    ...transferFilterOut,
    transferredAt: { $gte: startDate, $lte: endDate },
  });

  // Assignments & Expenditures
  const assignmentsInRange = await Assignment.find({
    ...baseFilter,
    ...typeFilter,
    assignedAt: { $gte: startDate, $lte: endDate },
  });
  const expendituresInRange = await Expenditure.find({
    ...baseFilter,
    ...typeFilter,
    expendedAt: { $gte: startDate, $lte: endDate },
  });

  const opening =
    sum(purchasesBefore) + sum(transfersInBefore) - sum(transfersOutBefore);
  const netMovement =
    sum(purchasesInRange) + sum(transfersInRange) - sum(transfersOutRange);
  const closing =
    opening +
    netMovement -
    sum(expendituresInRange) -
    sum(assignmentsInRange);

  res.json({
    range: { start: startDate, end: endDate },
    metrics: {
      opening,
      netMovement,
      closing,
      assigned: sum(assignmentsInRange),
      expended: sum(expendituresInRange),
    },
    breakdown: {
      purchases: sum(purchasesInRange),
      transferIn: sum(transfersInRange),
      transferOut: sum(transfersOutRange),
    },
  });
};

export const getDashboardMetrics = async (req, res) => {
  const { start, end, baseId, equipmentTypeId } = req.query;
  const dateFilter = {};
  if (start) dateFilter.$gte = new Date(start);
  if (end) dateFilter.$lte = new Date(end);

  // Build base/equipment filters
  const baseFilter = baseId ? { base: baseId } : {};
  const eqTypeFilter = equipmentTypeId ? { equipmentType: equipmentTypeId } : {};

  // Purchases
  const purchaseQ = { ...baseFilter, ...eqTypeFilter };
  if (start || end) purchaseQ.purchasedAt = dateFilter;
  const purchases = await Purchase.aggregate([
    { $match: purchaseQ },
    { $group: { _id: null, total: { $sum: "$quantity" } } }
  ]);
  const totalPurchases = purchases[0]?.total || 0;

  // Transfers In
  const transferInQ = { toBase: baseId, ...eqTypeFilter };
  if (start || end) transferInQ.transferredAt = dateFilter;
  const transfersIn = await Transfer.aggregate([
    { $match: transferInQ },
    { $group: { _id: null, total: { $sum: "$quantity" } } }
  ]);
  const totalTransfersIn = transfersIn[0]?.total || 0;

  // Transfers Out
  const transferOutQ = { fromBase: baseId, ...eqTypeFilter };
  if (start || end) transferOutQ.transferredAt = dateFilter;
  const transfersOut = await Transfer.aggregate([
    { $match: transferOutQ },
    { $group: { _id: null, total: { $sum: "$quantity" } } }
  ]);
  const totalTransfersOut = transfersOut[0]?.total || 0;

  // Assigned
  const assignmentQ = { ...baseFilter, ...eqTypeFilter };
  if (start || end) assignmentQ.assignedAt = dateFilter;
  const assigned = await Assignment.aggregate([
    { $match: assignmentQ },
    { $group: { _id: null, total: { $sum: "$quantity" } } }
  ]);
  const totalAssigned = assigned[0]?.total || 0;

  // Expended
  const expendedQ = { ...baseFilter, ...eqTypeFilter };
  if (start || end) expendedQ.expendedAt = dateFilter;
  const expended = await Expenditure.aggregate([
    { $match: expendedQ },
    { $group: { _id: null, total: { $sum: "$quantity" } } }
  ]);
  const totalExpended = expended[0]?.total || 0;

  // Opening/Closing Balance (simplified, assumes opening = purchases + transfers in - transfers out - assigned - expended)
  const openingBalance = totalPurchases + totalTransfersIn - totalTransfersOut - totalAssigned - totalExpended;
  const closingBalance = openingBalance; // For demo, same as opening (adjust as per your logic)

  res.json({
    openingBalance,
    closingBalance,
    netMovement: totalPurchases + totalTransfersIn - totalTransfersOut,
    assigned: totalAssigned,
    expended: totalExpended,
    details: {
      purchases: totalPurchases,
      transfersIn: totalTransfersIn,
      transfersOut: totalTransfersOut
    }
  });
};

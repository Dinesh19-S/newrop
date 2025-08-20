import express from 'express';
import { createPurchase, getPurchases } from '../controllers/purchaseController.js';
import { requireRole } from '../middleware/rbac.js';

const router = express.Router();

router.post('/', requireRole('Admin', 'LogisticsOfficer'), createPurchase);
router.get('/', requireRole('Admin', 'BaseCommander', 'LogisticsOfficer'), getPurchases);

export default router;

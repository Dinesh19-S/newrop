import { Router } from 'express';
import { createExpenditure, getExpenditures } from '../controllers/expenditureController.js';
import { requireRole } from '../middleware/rbac.js';
const router = Router();
router.post('/', requireRole('Admin', 'BaseCommander'), createExpenditure);
router.get('/', requireRole('Admin', 'BaseCommander'), getExpenditures);
export default router;

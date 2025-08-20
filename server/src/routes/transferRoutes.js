import { Router } from 'express';
import { createTransfer, getTransfers } from '../controllers/transferController.js';
import { requireRole } from '../middleware/rbac.js';

const router = Router();

router.post('/', requireRole('Admin', 'LogisticsOfficer'), createTransfer);
router.get('/', requireRole('Admin', 'BaseCommander', 'LogisticsOfficer'), getTransfers);

export default router;

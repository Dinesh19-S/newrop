import { Router } from 'express';
import { createAssignment, getAssignments } from '../controllers/assignmentController.js';
import { requireRole } from '../middleware/rbac.js';
const router = Router();
router.post('/', requireRole('Admin', 'BaseCommander'), createAssignment);
router.get('/', requireRole('Admin', 'BaseCommander'), getAssignments);
export default router;

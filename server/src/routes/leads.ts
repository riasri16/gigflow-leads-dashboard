import { Router } from 'express';
import {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  exportLeadsCSV,
  leadValidation,
} from '../controllers/leadController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getLeads);
router.get('/export', authorize('admin'), exportLeadsCSV);
router.get('/:id', getLeadById);
router.post('/', leadValidation, createLead);
router.put('/:id', leadValidation, updateLead);
router.delete('/:id', deleteLead);

export default router;

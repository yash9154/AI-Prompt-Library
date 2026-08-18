import { Router } from 'express';
import {
  createPrompt,
  getAllPrompts,
  getPromptById,
  updatePrompt,
  deletePrompt
} from '../controllers/promptController';

const router = Router();

router.post('/', createPrompt);
router.get('/', getAllPrompts);
router.get('/:id', getPromptById);
router.put('/:id', updatePrompt);
router.delete('/:id', deletePrompt);

export default router;

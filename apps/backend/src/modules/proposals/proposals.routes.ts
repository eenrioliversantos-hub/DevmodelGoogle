import { Router } from 'express';
import { proposalsController } from './proposals.controller.js';

const router = Router();

router.get('/', proposalsController.list);
router.post('/', proposalsController.create);
router.put('/:id', proposalsController.update);

export { router as proposalsRouter };
export default router;

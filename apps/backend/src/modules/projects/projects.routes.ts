import { Router } from 'express';
import { projectsController } from './projects.controller.js';

const router = Router();

router.get('/', projectsController.list);
router.post('/', projectsController.create);
router.put('/:id', projectsController.update);

router.get('/artifacts', projectsController.listArtifacts);
router.put('/artifacts/:id', projectsController.updateArtifact);

export { router as projectsRouter };
export default router;

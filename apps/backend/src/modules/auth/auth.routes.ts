import { Router } from 'express';
import { authController } from './auth.controller.js';

const router = Router();

router.post('/verify', authController.verify);
router.get('/verify', authController.verify);

export { router as authRouter };
export default router;

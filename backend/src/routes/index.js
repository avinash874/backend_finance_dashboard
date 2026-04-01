import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import financialRecordRoutes from './financialRecord.routes.js';
import dashboardRoutes from './dashboard.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/financial-records', financialRecordRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;

import { Router } from 'express';
import * as controlador from '../controllers/reportes.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/roles.middleware.js';

const router = Router();

router.use(authenticate, authorize('administrador'));
router.get('/resumen', controlador.resumen);
router.get('/por-vencer', controlador.porVencer);
router.get('/entregas-por-mes', controlador.entregasPorMes);

export default router;
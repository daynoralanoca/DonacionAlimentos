import { Router } from 'express';
import * as controlador from '../controllers/inventario.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/roles.middleware.js';

const router = Router();

router.use(authenticate, authorize('voluntario', 'administrador'));
router.get('/alertas', controlador.alertas);
router.get('/', controlador.listar);

export default router;
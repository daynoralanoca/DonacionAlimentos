import { Router } from 'express';
import { crear, recientes, historial, mias } from '../controllers/entregas.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/roles.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { validarEntrega } from '../validators/entregas.validator.js';

const router = Router();

router.post('/', authenticate, authorize('voluntario'), validarEntrega, validate, crear);
router.get('/recientes', authenticate, authorize('administrador'), recientes);
router.get('/historial', authenticate, authorize('administrador'), historial);
router.get('/mias', authenticate, authorize('voluntario'), mias);

export default router;
import { Router } from 'express';
import * as controlador from '../controllers/beneficiarios.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/roles.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { validarBeneficiario } from '../validators/beneficiarios.validator.js';

const router = Router();

router.use(authenticate, authorize('administrador'));
router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);
router.post('/', validarBeneficiario, validate, controlador.crear);
router.put('/:id', validarBeneficiario, validate, controlador.actualizar);
router.delete('/:id', controlador.eliminar);

export default router;
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, forgotPassword, me, cambiarRol } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/roles.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  validarRegistro,
  validarLogin,
  validarForgotPassword,
  validarCambioRol,
} from '../validators/auth.validator.js';

const limitar = (max, message, extra = {}) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => res.status(429).json({ ok: false, message }),
    ...extra,
  });

const limitarLogin = limitar(10, 'Demasiados intentos de inicio de sesión. Espera 15 minutos', { skipSuccessfulRequests: true });
const limitarForgot = limitar(5, 'Demasiadas solicitudes de recuperación. Espera 15 minutos');

const router = Router();

router.post('/register', validarRegistro, validate, register);
router.post('/login', limitarLogin, validarLogin, validate, login);
router.post('/forgot-password', limitarForgot, validarForgotPassword, validate, forgotPassword);
router.get('/me', authenticate, me);
router.patch('/rol', authenticate, authorize('donador', 'voluntario'), validarCambioRol, validate, cambiarRol);

export default router;
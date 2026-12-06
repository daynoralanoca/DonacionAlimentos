import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import * as controlador from '../controllers/usuarios.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/roles.middleware.js';

const carpeta = path.resolve('uploads');
fs.mkdirSync(carpeta, { recursive: true });

const almacenamiento = multer.diskStorage({
  destination: (req, archivo, cb) => cb(null, carpeta),
  filename: (req, archivo, cb) => cb(null, `${req.usuario.id}-${Date.now()}${path.extname(archivo.originalname).toLowerCase()}`)
});

const subida = multer({
  storage: almacenamiento,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, archivo, cb) => cb(null, /^image\/(png|jpe?g|webp)$/.test(archivo.mimetype))
});

const router = Router();

router.get('/me/estadisticas', authenticate, controlador.estadisticasMias);
router.patch('/me/foto', authenticate, subida.single('foto'), controlador.subirFoto);
router.get('/', authenticate, authorize('administrador'), controlador.listar);

export default router;
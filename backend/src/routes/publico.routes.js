import { Router } from 'express';
import * as controlador from '../controllers/publico.controller.js';

const router = Router();

router.get('/estadisticas', controlador.estadisticas);
router.get('/sedes', controlador.sedes);
router.get('/datos-curiosos', controlador.datosCuriosos);

export default router;
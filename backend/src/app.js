import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import rutas from './routes/index.routes.js';
import { notFound } from './middlewares/notFound.middleware.js';
import { errorHandler } from './middlewares/errorHandler.middleware.js';
import helmet from 'helmet';

const app = express();
const carpetaUploads = path.resolve('uploads');

fs.mkdirSync(carpetaUploads, { recursive: true });

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use('/uploads', express.static(carpetaUploads));
app.use('/api', rutas);
app.use(notFound);
app.use(errorHandler);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

export default app;
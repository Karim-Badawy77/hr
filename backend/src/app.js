import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import hrRoutes from './routes/hr.js';
import { errorHandler } from './middleware/errors.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '2mb' }));
  app.use('/uploads', express.static(path.resolve(process.env.UPLOAD_DIR || path.join(root, 'uploads'))));
  app.use('/hr', hrRoutes);
  app.use((req, res) => res.status(404).json({ error: 'المسار غير موجود' }));
  app.use(errorHandler);
  return app;
}

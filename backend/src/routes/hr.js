import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { RANKS } from '../models/employee.js';
import { createEmployee, getEmployee, updateEmployee, deleteEmployee, replaceEmployeeImage } from '../controllers/employees.js';
import { asyncRoute } from '../middleware/errors.js';
import { Employee } from '../models/employee.js';

const uploadsDir = process.env.UPLOAD_DIR
  ? path.resolve(process.cwd(), process.env.UPLOAD_DIR)
  : path.resolve(process.cwd(), 'uploads');
await fs.mkdir(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, uploadsDir),
  filename: async (req, file, callback) => {
    try {
      const employee = await Employee.findOne({ _id: req.params.id, deletedAt: null }).select('milId');
      if (!employee) return callback(Object.assign(new Error('لم يتم العثور على الموظف'), { status: 404 }));
      const extension = ({ 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' })[file.mimetype];
      callback(null, `${employee.milId}-${crypto.randomUUID()}${extension}`);
    } catch (error) { callback(error); }
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return callback(Object.assign(new Error('نوع الصورة غير مدعوم'), { status: 400 }));
    }
    callback(null, true);
  },
});

const router = Router();
router.get('/ranks', (req, res) => res.json(RANKS));
router.post('/employees', asyncRoute(createEmployee));
router.get('/employees/:id', asyncRoute(getEmployee));
router.put('/employees/:id', asyncRoute(updateEmployee));
router.delete('/employees/:id', asyncRoute(deleteEmployee));
router.post('/employees/:id/image', upload.single('image'), (req, res, next) => {
  req.removeUpload = async (filePath) => { if (filePath) await fs.rm(filePath, { force: true }); };
  req.previousUploadPath = (url) => path.join(uploadsDir, path.basename(url));
  asyncRoute(replaceEmployeeImage)(req, res, next);
});

export default router;

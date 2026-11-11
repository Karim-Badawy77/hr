import { Router } from 'express';
import multer from 'multer';
import { memoryStorage } from 'multer';
import { RANKS } from '../models/employee.js';
import { createEmployee, getEmployee, updateEmployee, deleteEmployee, replaceEmployeeImage, listEmployees } from '../controllers/employees.js';
import { asyncRoute } from '../middleware/errors.js';
import { Employee } from '../models/employee.js';
const upload = multer({
  storage: memoryStorage(),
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
router.get('/employees', asyncRoute(listEmployees));
router.get('/employees/:id', asyncRoute(getEmployee));
router.put('/employees/:id', asyncRoute(updateEmployee));
router.delete('/employees/:id', asyncRoute(deleteEmployee));
router.post('/employees/:id/image', upload.single('image'), asyncRoute(replaceEmployeeImage));

export default router;

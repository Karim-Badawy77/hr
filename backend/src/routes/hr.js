import { exportReport, reportFields } from '../controllers/reports.js';
import { Router } from 'express';
import multer from 'multer';
import { memoryStorage } from 'multer';
import { MILITARY_QUALIFICATION_LABELS, RANKS } from '../models/employee.js';
import { createEmployee, getEmployee, updateEmployee, deleteEmployee, replaceEmployeeImage, listEmployees } from '../controllers/employees.js';
import { asyncRoute } from '../middleware/errors.js';
import { directoryChoices, listActivity, listDirectory } from '../controllers/directory.js';
import { addMembers, createGroup, deleteGroup, editGroup, getGroup, listGroups, removeMember } from '../controllers/groups.js';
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
router.get('/reports/fields', reportFields);
router.post('/reports/:scope/:id', asyncRoute(exportReport));
router.get('/directory', asyncRoute(listDirectory));
router.get('/directory/filters', asyncRoute(directoryChoices));
router.get('/directory/activity', asyncRoute(listActivity));
router.get('/groups', asyncRoute(listGroups));
router.post('/groups', asyncRoute(createGroup));
router.get('/groups/:id', asyncRoute(getGroup));
router.patch('/groups/:id', asyncRoute(editGroup));
router.delete('/groups/:id', asyncRoute(deleteGroup));
router.post('/groups/:id/members', asyncRoute(addMembers));
router.delete('/groups/:id/members/:employeeId', asyncRoute(removeMember));
router.get('/ranks', (req, res) => res.json(RANKS));
router.get('/military-qualifications', (req, res) => res.json(MILITARY_QUALIFICATION_LABELS));
router.post('/employees', asyncRoute(createEmployee));
router.get('/employees', asyncRoute(listEmployees));
router.get('/employees/:id', asyncRoute(getEmployee));
router.put('/employees/:id', asyncRoute(updateEmployee));
router.delete('/employees/:id', asyncRoute(deleteEmployee));
router.post('/employees/:id/image', upload.single('image'), asyncRoute(replaceEmployeeImage));

export default router;

import express from 'express';
import { body } from 'express-validator';
import {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getProjects);
router.get('/:id', getProject);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Project title is required'),
    body('description').optional().trim(),
  ],
  createProject
);

router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

export default router;

import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTaskSchema, idParamSchema, listQuerySchema, updateTaskSchema,
} from '../utils/schemas.js';
import {
  createTask, deleteTask, getStats, getTask, listCategories, listTasks, updateTask,
} from '../controllers/taskController.js';

const router = Router();

router.use(requireAuth); // protects EVERY /api/tasks route

// Static paths must be declared before '/:id'
router.get('/stats', getStats);
router.get('/categories', listCategories);

router.get('/', validate(listQuerySchema, 'query'), listTasks);
router.post('/', validate(createTaskSchema), createTask);
router.get('/:id', validate(idParamSchema, 'params'), getTask);
router.patch('/:id', validate(idParamSchema, 'params'), validate(updateTaskSchema), updateTask);
router.delete('/:id', validate(idParamSchema, 'params'), deleteTask);

export default router;

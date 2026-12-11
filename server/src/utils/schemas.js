import { z } from 'zod';

const STATUSES = ['todo', 'in_progress', 'completed'];
const PRIORITIES = ['low', 'medium', 'high'];

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }, 'Invalid calendar date');

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().toLowerCase().email('Invalid email').max(255),
  // bcrypt only uses the first 72 bytes, so cap there
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .max(72, 'At most 72 characters')
    .regex(/[A-Za-z]/, 'Must contain a letter')
    .regex(/\d/, 'Must contain a number'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(1).max(72),
});

const taskFields = {
  title: z.string().trim().min(1, 'Title is required').max(255),
  description: z.string().trim().max(5000).nullable(),
  status: z.enum(STATUSES),
  priority: z.enum(PRIORITIES),
  category: z.string().trim().min(1).max(50),
  due_date: dateOnly.nullable(),
};

export const createTaskSchema = z.object({
  title: taskFields.title,
  description: taskFields.description.optional(),
  status: taskFields.status.default('todo'),
  priority: taskFields.priority.default('medium'),
  category: taskFields.category.default('General'),
  due_date: taskFields.due_date.optional(),
});

export const updateTaskSchema = z
  .object({
    title: taskFields.title,
    description: taskFields.description,
    status: taskFields.status,
    priority: taskFields.priority,
    category: taskFields.category,
    due_date: taskFields.due_date,
  })
  .partial()
  .refine((o) => Object.keys(o).length > 0, 'Provide at least one field to update');

export const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  category: z.string().trim().max(50).optional(),
  overdue: z.enum(['true', 'false']).optional(),
  sort: z.enum(['created_at', 'updated_at', 'due_date', 'priority', 'title']).default('created_at'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

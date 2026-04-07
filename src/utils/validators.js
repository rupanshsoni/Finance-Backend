const { z } = require('zod');

// ─── Auth Schemas ───────────────────────────────────────────────

const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .trim(),
  email: z
    .string({ required_error: 'Email is required' })
    .email('Invalid email address')
    .trim()
    .toLowerCase(),
  password: z
    .string({ required_error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password must not exceed 128 characters'),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .email('Invalid email address')
    .trim()
    .toLowerCase(),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});

// ─── Financial Record Schemas ───────────────────────────────────

const createRecordSchema = z.object({
  amount: z
    .number({ required_error: 'Amount is required', invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be greater than 0'),
  type: z.enum(['income', 'expense'], {
    required_error: 'Type is required',
    invalid_type_error: "Type must be 'income' or 'expense'",
  }),
  category: z
    .string({ required_error: 'Category is required' })
    .min(1, 'Category is required')
    .max(50, 'Category must not exceed 50 characters')
    .trim(),
  date: z
    .string({ required_error: 'Date is required' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  notes: z
    .string()
    .max(500, 'Notes must not exceed 500 characters')
    .trim()
    .optional()
    .nullable(),
});

const updateRecordSchema = z
  .object({
    amount: z
      .number({ invalid_type_error: 'Amount must be a number' })
      .positive('Amount must be greater than 0')
      .optional(),
    type: z.enum(['income', 'expense'], {
      invalid_type_error: "Type must be 'income' or 'expense'",
    }).optional(),
    category: z
      .string()
      .min(1, 'Category cannot be empty')
      .max(50, 'Category must not exceed 50 characters')
      .trim()
      .optional(),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
      .optional(),
    notes: z
      .string()
      .max(500, 'Notes must not exceed 500 characters')
      .trim()
      .optional()
      .nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

// ─── User Management Schemas ────────────────────────────────────

const updateRoleSchema = z.object({
  role: z.enum(['viewer', 'analyst', 'admin'], {
    required_error: 'Role is required',
    invalid_type_error: "Role must be 'viewer', 'analyst', or 'admin'",
  }),
});

const updateStatusSchema = z.object({
  status: z.enum(['active', 'inactive'], {
    required_error: 'Status is required',
    invalid_type_error: "Status must be 'active' or 'inactive'",
  }),
});

// ─── Validation Middleware ──────────────────────────────────────

/**
 * Express middleware factory for Zod body validation.
 * Strips unknown keys and passes cleaned data to next handler.
 * @param {z.ZodSchema} schema - Zod schema to validate against
 */
const validateBody = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.body);
    req.body = parsed; // overwrite with stripped/transformed data
    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      // Zod v4 uses 'issues', Zod v3 uses 'errors'
      const issues = err.issues || err.errors || [];
      const errors = issues.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }
    next(err);
  }
};

module.exports = {
  registerSchema,
  loginSchema,
  createRecordSchema,
  updateRecordSchema,
  updateRoleSchema,
  updateStatusSchema,
  validateBody,
};

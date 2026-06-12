const { body, param, query } = require('express-validator');

const createExpenseRules = [
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isString().withMessage('Category must be a string')
    .trim(),
  body('note')
    .optional()
    .isString().withMessage('Note must be a string')
    .trim(),
  body('expense_date')
    .optional({ values: 'null' })
    .isISO8601().withMessage('expense_date must be a valid date (YYYY-MM-DD)'),
];

const updateExpenseRules = [
  body('amount')
    .optional()
    .isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
  body('category')
    .optional()
    .isString().withMessage('Category must be a string')
    .trim(),
  body('note')
    .optional()
    .isString().withMessage('Note must be a string')
    .trim(),
  body('expense_date')
    .optional({ values: 'null' })
    .isISO8601().withMessage('expense_date must be a valid date (YYYY-MM-DD)'),
];

const idParamRule = [
  param('id').isInt({ gt: 0 }).withMessage('ID must be a positive integer'),
];

const listQueryRules = [
  query('page').optional().isInt({ gt: 0 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ gt: 0 }).withMessage('Limit must be a positive integer'),
  query('start_date').optional().isISO8601().withMessage('start_date must be YYYY-MM-DD'),
  query('end_date').optional().isISO8601().withMessage('end_date must be YYYY-MM-DD'),
];

const summaryQueryRules = [
  query('month').optional().matches(/^\d{4}-\d{2}$/).withMessage('month must be YYYY-MM format'),
];

function validate(req, res, next) {
  const { validationResult } = require('express-validator');
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

module.exports = {
  createExpenseRules,
  updateExpenseRules,
  idParamRule,
  listQueryRules,
  summaryQueryRules,
  validate,
};

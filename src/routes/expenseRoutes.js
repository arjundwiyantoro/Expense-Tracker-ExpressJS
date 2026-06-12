const { Router } = require('express');
const expenseController = require('../controllers/expenseController');
const {
  createExpenseRules,
  updateExpenseRules,
  idParamRule,
  listQueryRules,
  summaryQueryRules,
  validate,
} = require('../middleware/validators');

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Expense:
 *       type: object
 *       required: [amount, category]
 *       properties:
 *         id:
 *           type: integer
 *         amount:
 *           type: number
 *           format: float
 *         category:
 *           type: string
 *         note:
 *           type: string
 *         expense_date:
 *           type: string
 *           format: date
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *     Error:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         errors:
 *           type: array
 *
 * /api/expenses/summary:
 *   get:
 *     summary: Get monthly summary
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: month
 *         schema:
 *           type: string
 *           pattern: '^\d{4}-\d{2}$'
 *         description: Month in YYYY-MM format (defaults to current month)
 *     responses:
 *       200:
 *         description: Monthly summary with category breakdown and daily totals
 */
router.get('/summary', summaryQueryRules, validate, expenseController.getSummary);

/**
 * @swagger
 * /api/expenses:
 *   get:
 *     summary: List all expenses (paginated)
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Paginated expense list
 */
router.get('/', listQueryRules, validate, expenseController.getAll);

/**
 * @swagger
 * /api/expenses/{id}:
 *   get:
 *     summary: Get expense by ID
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Single expense
 *       404:
 *         description: Expense not found
 */
router.get('/:id', idParamRule, validate, expenseController.getById);

/**
 * @swagger
 * /api/expenses:
 *   post:
 *     summary: Create a new expense
 *     tags: [Expenses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, category]
 *             properties:
 *               amount:
 *                 type: number
 *               category:
 *                 type: string
 *               note:
 *                 type: string
 *               expense_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Expense created
 *       400:
 *         description: Validation error
 */
router.post('/', createExpenseRules, validate, expenseController.create);

/**
 * @swagger
 * /api/expenses/{id}:
 *   put:
 *     summary: Update an expense (partial allowed)
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               category:
 *                 type: string
 *               note:
 *                 type: string
 *               expense_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Expense updated
 *       404:
 *         description: Expense not found
 */
router.put('/:id', updateExpenseRules, idParamRule, validate, expenseController.update);

/**
 * @swagger
 * /api/expenses/{id}:
 *   delete:
 *     summary: Delete an expense
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Deleted (no content)
 *       404:
 *         description: Expense not found
 */
router.delete('/:id', idParamRule, validate, expenseController.remove);

module.exports = router;

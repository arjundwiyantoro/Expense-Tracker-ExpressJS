const { Router } = require('express');
const categoryController = require('../controllers/categoryController');

const router = Router();

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: List all categories
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Array of categories with name and icon
 */
router.get('/', categoryController.getAll);

module.exports = router;

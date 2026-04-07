const { Router } = require('express');
const dashboardController = require('./dashboard.controller');
const { verifyToken } = require('../../middleware/auth');
const { allowRoles } = require('../../middleware/rbac');

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard analytics and summary endpoints (analyst + admin)
 */

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get financial summary
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     description: Returns total income, total expenses, net balance, and total record count. Analyst and admin access.
 *     responses:
 *       200:
 *         description: Summary retrieved
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         total_income:
 *                           type: number
 *                           example: 150000
 *                         total_expense:
 *                           type: number
 *                           example: 85000
 *                         net_balance:
 *                           type: number
 *                           example: 65000
 *                         total_records:
 *                           type: integer
 *                           example: 42
 *       403:
 *         description: Viewer role cannot access
 */
router.get('/summary', verifyToken, allowRoles('analyst', 'admin'), dashboardController.summary);

/**
 * @swagger
 * /api/dashboard/by-category:
 *   get:
 *     summary: Get category-wise totals
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     description: Returns financial totals grouped by category and type.
 *     responses:
 *       200:
 *         description: Category totals retrieved
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           category:
 *                             type: string
 *                             example: salary
 *                           type:
 *                             type: string
 *                             example: income
 *                           total:
 *                             type: number
 *                             example: 60000
 *                           count:
 *                             type: integer
 *                             example: 12
 */
router.get('/by-category', verifyToken, allowRoles('analyst', 'admin'), dashboardController.byCategory);

/**
 * @swagger
 * /api/dashboard/trends:
 *   get:
 *     summary: Get monthly trends
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     description: Returns income and expense totals grouped by month for a given year.
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: string
 *         description: Year to get trends for (defaults to current year)
 *         example: "2024"
 *     responses:
 *       200:
 *         description: Monthly trends retrieved
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         year:
 *                           type: string
 *                           example: "2024"
 *                         trends:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               period:
 *                                 type: string
 *                                 example: "2024-01"
 *                               total_income:
 *                                 type: number
 *                               total_expense:
 *                                 type: number
 *                               net:
 *                                 type: number
 *                               record_count:
 *                                 type: integer
 */
router.get('/trends', verifyToken, allowRoles('analyst', 'admin'), dashboardController.trends);

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     summary: Get recent transactions
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     description: Returns the most recent N financial records.
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of recent records to return (max 50)
 *     responses:
 *       200:
 *         description: Recent activity retrieved
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/FinancialRecord'
 */
router.get('/recent', verifyToken, allowRoles('analyst', 'admin'), dashboardController.recent);

module.exports = router;

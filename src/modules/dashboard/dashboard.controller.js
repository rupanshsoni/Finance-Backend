const dashboardService = require('./dashboard.service');
const { sendSuccess } = require('../../utils/response');

const summary = (req, res, next) => {
  try {
    const data = dashboardService.getSummary();
    return sendSuccess(res, 200, 'Dashboard summary retrieved', data);
  } catch (err) {
    next(err);
  }
};

const byCategory = (req, res, next) => {
  try {
    const data = dashboardService.getByCategory();
    return sendSuccess(res, 200, 'Category totals retrieved', data);
  } catch (err) {
    next(err);
  }
};

const trends = (req, res, next) => {
  try {
    const data = dashboardService.getTrends(req.query.year);
    return sendSuccess(res, 200, 'Monthly trends retrieved', data);
  } catch (err) {
    next(err);
  }
};

const recent = (req, res, next) => {
  try {
    const data = dashboardService.getRecent(req.query.limit);
    return sendSuccess(res, 200, 'Recent activity retrieved', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { summary, byCategory, trends, recent };

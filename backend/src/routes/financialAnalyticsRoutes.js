const express = require('express');

const router = express.Router();

const authenticate = require('../middleware/auth');
const controller = require('../controllers/financialAnalyticsController');

router.use(authenticate);

router.get('/forecast', controller.getForecast);
router.get('/forecasts', controller.getForecastHistory);

router.post('/reports', controller.createReport);
router.get('/reports', controller.getReportHistory);

module.exports = router;
const analyticsService = require('../services/financialAnalyticsService');

function validDate(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(value)
        && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

const getForecast = async (req, res, next) => {
    try {
        const forecast = await analyticsService.getForecast(req.user.id);

        return res.status(200).json(forecast);
    } catch (error) {
        next(error);
    }
};

const getForecastHistory = async (req, res, next) => {
    try {
        const forecasts = await analyticsService.getForecastHistory(req.user.id);

        return res.status(200).json(forecasts);
    } catch (error) {
        next(error);
    }
};

const createReport = async (req, res, next) => {
    try {
        const { startDate, endDate } = req.body;

        if (!validDate(startDate) || !validDate(endDate)) {
            return res.status(400).json({
                error: 'Укажите корректные даты в формате YYYY-MM-DD.'
            });
        }

        if (startDate > endDate) {
            return res.status(400).json({
                error: 'Начальная дата не может быть позже конечной.'
            });
        }

        const report = await analyticsService.createReport(
            req.user.id,
            startDate,
            endDate
        );

        return res.status(201).json(report);
    } catch (error) {
        next(error);
    }
};

const getReportHistory = async (req, res, next) => {
    try {
        const reports = await analyticsService.getReportHistory(req.user.id);

        return res.status(200).json(reports);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getForecast,
    getForecastHistory,
    createReport,
    getReportHistory
};

const { Op } = require('sequelize');

const Transaction = require('../models/transaction');
const FinancialForecast = require('../models/financialForecast');
const FinancialReport = require('../models/financialReport');

function roundMoney(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function dateOnly(date) {
    return date.toISOString().slice(0, 10);
}

function monthRange(year, month) {
    const start = new Date(Date.UTC(year, month, 1));
    const end = new Date(Date.UTC(year, month + 1, 0));

    return {
        start: dateOnly(start),
        end: dateOnly(end)
    };
}

function sumByType(transactions, type) {
    return roundMoney(
        transactions
            .filter((item) => String(item.type).toUpperCase() === type)
            .reduce((sum, item) => sum + Number(item.amount), 0)
    );
}

// Все транзакции, прогнозы и отчёты общие для авторизованных пользователей.
async function getForecast() {
    const now = new Date();

    const currentMonthStart = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    );

    const months = [];

    // Берём три последних завершённых месяца.
    for (let offset = 3; offset >= 1; offset -= 1) {
        const monthDate = new Date(Date.UTC(
            currentMonthStart.getUTCFullYear(),
            currentMonthStart.getUTCMonth() - offset,
            1
        ));

        const range = monthRange(
            monthDate.getUTCFullYear(),
            monthDate.getUTCMonth()
        );

        const transactions = await Transaction.findAll({
            where: {
                date: {
                    [Op.between]: [range.start, range.end]
                }
            },
            order: [['date', 'ASC']]
        });

        months.push({
            start: range.start,
            end: range.end,
            income: sumByType(transactions, 'INCOME'),
            expense: sumByType(transactions, 'EXPENSE')
        });
    }

    const averageIncome = roundMoney(
        months.reduce((sum, month) => sum + month.income, 0) / 3
    );

    const averageExpense = roundMoney(
        months.reduce((sum, month) => sum + month.expense, 0) / 3
    );

    const currentRange = monthRange(
        currentMonthStart.getUTCFullYear(),
        currentMonthStart.getUTCMonth()
    );

    const nextMonth = new Date(Date.UTC(
        currentMonthStart.getUTCFullYear(),
        currentMonthStart.getUTCMonth() + 1,
        1
    ));

    const targetRange = monthRange(
        nextMonth.getUTCFullYear(),
        nextMonth.getUTCMonth()
    );

    // Не сохраняем пустой прогноз, если нет ни доходов, ни расходов.
    if (averageIncome === 0 && averageExpense === 0) {
        return {
            empty: true,
            message: 'Недостаточно данных для построения прогноза.',
            periodStart: targetRange.start,
            periodEnd: targetRange.end,
            sourceMonths: months,
            averageIncome: 0,
            averageExpense: 0,
            predictedBalance: 0
        };
    }

    const forecast = await FinancialForecast.create({
        // userId не передаётся: прогноз общий.
        periodStart: targetRange.start,
        periodEnd: targetRange.end,
        sourceMonths: months,
        averageIncome,
        averageExpense,
        predictedBalance: roundMoney(averageIncome - averageExpense),
        method: 'THREE_MONTH_AVERAGE'
    });

    return {
        ...forecast.toJSON(),
        sourcePeriodStart: months[0].start,
        sourcePeriodEnd: months[2].end,
        currentMonthStart: currentRange.start
    };
}

async function createReport(startDate, endDate) {
    const transactions = await Transaction.findAll({
        where: {
            date: {
                [Op.between]: [startDate, endDate]
            }
        },
        order: [
            ['date', 'ASC'],
            ['id', 'ASC']
        ]
    });

    const income = sumByType(transactions, 'INCOME');
    const expense = sumByType(transactions, 'EXPENSE');

    const categoriesMap = new Map();

    transactions
        .filter((item) => String(item.type).toUpperCase() === 'EXPENSE')
        .forEach((item) => {
            const category = item.category || 'Другое';
            const current = categoriesMap.get(category) || 0;

            categoriesMap.set(
                category,
                roundMoney(current + Number(item.amount))
            );
        });

    const categories = Array.from(categoriesMap.entries())
        .map(([category, amount]) => ({
            category,
            amount,
            percentage: expense > 0
                ? roundMoney((amount / expense) * 100)
                : 0
        }))
        .sort((a, b) => b.amount - a.amount);

    const rows = transactions.map((item) => ({
        id: item.id,
        date: item.date,
        type: item.type,
        amount: Number(item.amount),
        category: item.category,
        description: item.description || '',
        paymentMethod: item.paymentMethod || ''
    }));

    const report = await FinancialReport.create({
        // userId не передаётся: отчёт общий.
        title: `Финансовый отчёт ${startDate} — ${endDate}`,
        periodStart: startDate,
        periodEnd: endDate,
        totalIncome: income,
        totalExpense: expense,
        balance: roundMoney(income - expense),
        transactionCount: rows.length,
        reportData: {
            categories,
            transactions: rows
        }
    });

    return {
        ...report.toJSON(),
        categories,
        transactions: rows
    };
}

async function getForecastHistory() {
    return FinancialForecast.findAll({
        where: {
            [Op.or]: [
                { averageIncome: { [Op.ne]: 0 } },
                { averageExpense: { [Op.ne]: 0 } }
            ]
        },
        order: [['createdAt', 'DESC']],
        limit: 20
    });
}

async function getReportHistory() {
    return FinancialReport.findAll({
        order: [['createdAt', 'DESC']],
        limit: 20
    });
}

module.exports = {
    getForecast,
    createReport,
    getForecastHistory,
    getReportHistory
};

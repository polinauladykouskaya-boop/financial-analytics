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
            .filter((item) => item.type === type)
            .reduce((sum, item) => sum + Number(item.amount), 0)
    );
}

async function getForecast(userId) {
    const now = new Date();
    const currentMonthStart = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    );

    const months = [];

    for (let offset = 3; offset >= 1; offset -= 1) {
        const date = new Date(Date.UTC(
            currentMonthStart.getUTCFullYear(),
            currentMonthStart.getUTCMonth() - offset,
            1
        ));

        const range = monthRange(
            date.getUTCFullYear(),
            date.getUTCMonth()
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

    const target = monthRange(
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

    const forecast = await FinancialForecast.create({
        userId,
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
        currentMonthStart: target.start
    };
}

async function createReport(userId, startDate, endDate) {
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
        .filter((item) => item.type === 'EXPENSE')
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

    const reportData = {
        categories,
        transactions: rows
    };

    const report = await FinancialReport.create({
        userId,
        title: `Финансовый отчёт ${startDate} — ${endDate}`,
        periodStart: startDate,
        periodEnd: endDate,
        totalIncome: income,
        totalExpense: expense,
        balance: roundMoney(income - expense),
        transactionCount: rows.length,
        reportData
    });

    return {
        ...report.toJSON(),
        categories,
        transactions: rows
    };
}

async function getForecastHistory(userId) {
    return FinancialForecast.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']],
        limit: 20
    });
}

async function getReportHistory(userId) {
    return FinancialReport.findAll({
        where: { userId },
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
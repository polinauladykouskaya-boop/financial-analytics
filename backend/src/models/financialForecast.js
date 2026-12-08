
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FinancialForecast = sequelize.define(
    'FinancialForecast',
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },

        userId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'users',
                key: 'id'
            },
            onDelete: 'CASCADE'
        },

        periodStart: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },

        periodEnd: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },

        sourceMonths: {
            type: DataTypes.JSONB,
            allowNull: false
        },

        averageIncome: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },

        averageExpense: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },

        predictedBalance: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },

        method: {
            type: DataTypes.STRING(100),
            allowNull: false,
            defaultValue: 'THREE_MONTH_AVERAGE'
        }
    },
    {
        tableName: 'financial_forecasts',
        timestamps: true
    }
);

module.exports = FinancialForecast;


const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FinancialReport = sequelize.define(
    'FinancialReport',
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

        title: {
            type: DataTypes.STRING(150),
            allowNull: false
        },

        periodStart: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },

        periodEnd: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },

        totalIncome: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },

        totalExpense: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },

        balance: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },

        transactionCount: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },

        reportData: {
            type: DataTypes.JSONB,
            allowNull: false
        }
    },
    {
        tableName: 'financial_reports',
        timestamps: true
    }
);

module.exports = FinancialReport;

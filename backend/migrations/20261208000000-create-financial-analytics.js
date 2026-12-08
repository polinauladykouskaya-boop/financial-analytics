'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('financial_forecasts', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            userId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            periodStart: {
                type: Sequelize.DATEONLY,
                allowNull: false
            },
            periodEnd: {
                type: Sequelize.DATEONLY,
                allowNull: false
            },
            sourceMonths: {
                type: Sequelize.JSONB,
                allowNull: false
            },
            averageIncome: {
                type: Sequelize.DECIMAL(12, 2),
                allowNull: false
            },
            averageExpense: {
                type: Sequelize.DECIMAL(12, 2),
                allowNull: false
            },
            predictedBalance: {
                type: Sequelize.DECIMAL(12, 2),
                allowNull: false
            },
            method: {
                type: Sequelize.STRING(100),
                allowNull: false,
                defaultValue: 'THREE_MONTH_AVERAGE'
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        await queryInterface.createTable('financial_reports', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },
            userId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            title: {
                type: Sequelize.STRING(150),
                allowNull: false
            },
            periodStart: {
                type: Sequelize.DATEONLY,
                allowNull: false
            },
            periodEnd: {
                type: Sequelize.DATEONLY,
                allowNull: false
            },
            totalIncome: {
                type: Sequelize.DECIMAL(12, 2),
                allowNull: false
            },
            totalExpense: {
                type: Sequelize.DECIMAL(12, 2),
                allowNull: false
            },
            balance: {
                type: Sequelize.DECIMAL(12, 2),
                allowNull: false
            },
            transactionCount: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0
            },
            reportData: {
                type: Sequelize.JSONB,
                allowNull: false
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        await queryInterface.addIndex(
            'financial_forecasts',
            ['userId', 'createdAt']
        );

        await queryInterface.addIndex(
            'financial_reports',
            ['userId', 'createdAt']
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable('financial_reports');
        await queryInterface.dropTable('financial_forecasts');
    }
};
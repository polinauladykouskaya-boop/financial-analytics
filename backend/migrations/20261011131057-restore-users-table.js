'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const columns = await queryInterface.describeTable('users');

        if (!columns.resetPasswordToken) {
            await queryInterface.addColumn('users', 'resetPasswordToken', {
                type: Sequelize.STRING(64),
                allowNull: true
            });
        }

        if (!columns.resetPasswordExpires) {
            await queryInterface.addColumn('users', 'resetPasswordExpires', {
                type: Sequelize.DATE,
                allowNull: true
            });
        }
    },

    async down(queryInterface) {
        const columns = await queryInterface.describeTable('users');

        if (columns.resetPasswordExpires) {
            await queryInterface.removeColumn('users', 'resetPasswordExpires');
        }

        if (columns.resetPasswordToken) {
            await queryInterface.removeColumn('users', 'resetPasswordToken');
        }
    }
};
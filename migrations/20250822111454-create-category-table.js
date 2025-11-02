'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('categoryTables', {
      id: {
        allowNull: false,
        autoIncrement: true,
        type: Sequelize.INTEGER
      },
      categoryId: {
        type: Sequelize.STRING,
        primaryKey: true,
      },
      categoryName: {
        type: Sequelize.STRING,
        uniqueKey: true
      },
      // timeCreated: {
      //   type: Sequelize.STRING
      // },
      // userId: {
      //   type: Sequelize.STRING
      // },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('categoryTables');
  }
};
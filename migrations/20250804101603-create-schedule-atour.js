'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('scheduleAtours', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        
        type: Sequelize.INTEGER
      },
      fullName: {
        type: Sequelize.STRING
      },
      phoneNumber: {
        type: Sequelize.STRING
      },
      preferredDate: {
        type: Sequelize.DATE
      },
      preferredTime: {
        type: Sequelize.DATE
      },
      eventType: {
        type: Sequelize.ENUM('Wedding', 'Corporate', 'Private', 'Other')
      },
      estimatedGuest: {
        type: Sequelize.ENUM('1-50', '51-100')
      },
      email: {
        type: Sequelize.STRING
      },
      additionalInfo: {
        type: Sequelize.STRING
      },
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
    await queryInterface.dropTable('scheduleAtours');
  }
};
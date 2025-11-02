'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('events', {
      id: {
        allowNull: false,
        autoIncrement: true,
        unique: true,
        type: Sequelize.INTEGER,
        
      },
      categoryId: {
        type: Sequelize.STRING
      },
      eventId: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.STRING
      },
      eventName: {
        type: Sequelize.STRING,
        uniqueKey: true
      },
      startEvent: {
        type: Sequelize.TIME
      },
      endEvent: {
        type: Sequelize.TIME
      },
      eventPrice: {
        type: Sequelize.DECIMAL(10, 2)
      },
      discountPrice: {
        type: Sequelize.STRING
                // type: Sequelize.DECIMAL(10, 2)

      },
      isDrinkIncluded: {
        type: Sequelize.BOOLEAN
      },
      extraAddons: {
        type: Sequelize.JSON
      },
      eventDate: {
        type: Sequelize.DATEONLY
      },
       eventImage: {
         type: Sequelize.STRING
       },
      eventDescription: {
        type: Sequelize.STRING
      },
      eventAddress: {
        type: Sequelize.STRING
      },
      eventCapacity: {
        type: Sequelize.INTEGER
      },
      eventOrganizer: {
        type: Sequelize.STRING
      },
      eventContact: {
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
    await queryInterface.dropTable('events');
  }
};
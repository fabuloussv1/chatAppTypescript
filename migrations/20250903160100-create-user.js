'use strict';

const { UUID } = require('sequelize');
const { otpExpired } = require('../src/messages');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      userId: {
        type: Sequelize.STRING
      },
      firstName: {
        type: Sequelize.STRING
      },
      lastName: {
        type: Sequelize.STRING
      },
      email: {
        type: Sequelize.STRING
      },
      phone: {
        type: Sequelize.STRING
      },
      passwordhash: {
        type: Sequelize.STRING
      },
      passwordSalt: {
        type: Sequelize.STRING
      },
      isEmailVerified: {
        type: Sequelize.STRING
      },
      eventId: {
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
    await queryInterface.dropTable('users');
  }
};


// User 
// userId (primaryKey UUID)                                                                               id (Unique)                                                                                                                                                                     
// firstName,  
// lastName,
// phone(unique),
// isEmailVerified,
// email (unique)
// passwordHash, passwordSalt
// createdAt,
// updatedAt

// Event
// id (unique AUTO INCREMENT)
// CATEGORY_ID (FK)
// eventId (primaryKey UUID)
// eventName (string, unique)
// eventPrice (decimal)
// DISCOUNT_ID : (FK)
// // discountPrice (decimal, optional)
// eventType (enum: wedding, birthday, corporate, other)
// eventDate (date)
// startAt (datetime)
// endAt (datetime)
// eventImage (string)
// eventDescription (text)
// eventAddress (string)
// eventCapacity (integer)

// addsOn
// ID (UNIQUE AUTO INCREMENT )
// addsOnId(primaryKey UUID)
// addsOnName(string UNIQUE)
// isDrinkIncluded(boolean)
// isDecorationIncluded(boolean)
// *addsOnPrice(decimal)
// ADDSON_ QUANTITY (INTEGER)
// createdAt,
// updatedAt

// DISCOUNT
// ID
// DISCOUNT_ID
// DISCOUNT_NAME eg (Xmas, Easter )
// DISCOUNT_AMOUNT: (DECIMAL )
// CREATED_AT…

// Booking((booking))
// id (unique AUTO INCREMENT ) 
// bookingId (primaryKey UUID)
// categoryId (FK → Categories.id)
// eventId (FK → Events.id)
// guestCount (integer): IF GUESTCOUNT IS GREATER THAN EVENTCAPACITY, POP UP AN ADVICE TO SELECT ADDONS 
// userId (FK → Users.id)
// packageId (FK → Packages.id)—OPTIONAL 
// startAt (datetime)
// endAt (datetime)
// BOOKING_STATUS ENUM(pending, completed, cancelled)
// packageStatus ENUM(pending, confirmed, completed, cancelled)
// price (decimal → hall base price + package price)
// IS_ADDSON_SELECTED: BOOLEAN
// ADD_ONs: (FK JSON) 
// BOOKING_PROCESSED_BY : STRING
// createdAt,
// updatedAt


// Package
// id (unique)
// packageId (primaryKey UUID)
// eventId (FK → Events.id)
// packageName (string)
// description (text)
// IS_ADDSON_SELECTED: BOOLEAN
// ADD_ONs: (FK JSON) 
// price (decimal)
// createdAt,
// updatedAt

// Category
// id (UUID unique)
// categoryId (primaryKey UUID)
// categoryName (string)
// createdAt,
// updatedAt

// TRANSACTION 
// TRANSACTION_ID
// BOOKING_ID (FK)
// PAYMENT_REFERENCE_NUM
// AMOUNT
// TRANSACTION_TYPE: ENUM (CREDIT / DEBIT)
// TRANSACTION_REFERENCE: FOR YOU AS A DEVELOPER TO MANAGE TRANS
// TRANSACTION_STATUS: (ENUM )
// CREATED_AT…

// otp
// id (unique)
// email (string)
// otp (string)
// expiredAt (datetime)
// createdAt,
// updatedAt

// scheduleAtour
// id (unique)
// scheduleId (primaryKey UUID)
// fullName (string)
// phoneNumber (string)
// scheduleDate (date)
// scheduleTime (time)

// eventType (enum: wedding, corporate, private, other)
// estimatedGuest (enum: 1-50, 51-100, 101-200, 201+)
// email (string)
// additionalInfo (text, optional)
// createdAt,
// updatedAt

// ADMIN ENDPOINTS👇

// SCHEDULED EVENT
// ID
// SCHEDULE_ID
// BOOKING_ID
// SCHEDULE DATE
// SCHEDULED_START_TIME
// SCHEDULED_END_TIME
// SCHEDULE_STATUS
// CREATED_AT

// COMPLAINT 
// ID
// COMPLAINT_ID
// USER_ID
// DESCRIPTION 
// CREATED_AT…






'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class scheduleAtour extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  scheduleAtour.init({
    fullName: DataTypes.STRING,
    phoneNumber: DataTypes.STRING,
    preferredDate: DataTypes.DATE,
    preferredTime: DataTypes.DATE,
    eventType: DataTypes.ENUM('Wedding', 'Corporate', 'Private', 'Other'),
    estimatedGuest: DataTypes.ENUM('1-50', '51-100'),
    email: DataTypes.STRING,
    additionalInfo: DataTypes.STRING,
    scheduleAtourId: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'scheduleAtour',
  });
  return scheduleAtour;
};
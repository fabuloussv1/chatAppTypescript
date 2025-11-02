'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EventPrice extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
       EventPrice.hasMany(models.event, {
      foreignKey: 'eventId',
      as: 'event'  
    })
    }
  }
  EventPrice.init({
    dayType: DataTypes.STRING,
    eventTime: DataTypes.STRING,
    duration: DataTypes.STRING,
    price: DataTypes.DECIMAL,
    drinksIncluded: DataTypes.INTEGER,
    notes: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'EventPrice',
  });
  return EventPrice;
};
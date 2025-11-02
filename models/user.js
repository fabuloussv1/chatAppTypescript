'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class user extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  user.init({
    userId: DataTypes.STRING,
    firstName: DataTypes.STRING,
    lastName: DataTypes.STRING,
    email: DataTypes.STRING,
    phone: DataTypes.STRING,
    passwordhash: DataTypes.STRING,
    passwordSalt: DataTypes.STRING,
    isEmailVerified: DataTypes.STRING,
    eventId: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'user',
  });
  return user;
};
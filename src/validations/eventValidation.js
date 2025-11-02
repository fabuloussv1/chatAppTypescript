const Joi = require("joi")


const createEventSchema = Joi.object({
  eventName: Joi.string().required(),
  eventPrice: Joi.string().required(),
  startEvent: Joi.string().required(),
  endEvent: Joi.string().pattern(/^([0-1]\d|2[0-3]):([0-5]\d)$/).required(),
  eventDate:Joi.date().required(),
  discountPrice:Joi.string(),
  isDrinkIncluded:Joi.boolean().required(),
  guestCount: Joi.number().required(),
 
});


module.exports = { createEventSchema };

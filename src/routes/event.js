const express = require("express")
const router = express.Router();
const {authorization} = require("../middlewares/authorization");
const { createEventSchema } = require("../validations/eventValidation");
const {createEvent, getUserEvents, getEventById, updateEvent, cancelEvent} = require("../controllers/event");
const validationmiddleware = require("../middlewares/validationMiddleware");

router.post('/createEvent', validationmiddleware(createEventSchema),authorization, createEvent); 

router.get('/getSingleUserEvents',authorization, getUserEvents);

router.get('/getSingleUserEventbyId',authorization, getEventById);

router.put('/updateEvent/:id', updateEvent);

router.delete('/deleteEvent/:id',cancelEvent);

module.exports = router;







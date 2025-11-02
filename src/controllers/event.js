require("dotenv").config();
const messages = require("../messages");
const {event,user} = require("../../models");
const {Op} = require("sequelize")
const { v4: uuidv4 } = require("uuid");
const jwt = require("jsonwebtoken")

;

const createEvent = async (req, res) => {
  try {
    const { 
      eventName, 
      eventPrice, 
      startEvent, 
      endEvent,
      eventDate,  
      discountPrice,  
      isDrinkIncluded,
      guestCount,
      specialRequests 
    } = req.body;
    const  {userId}  = req.params
    console.log("user",userId)
   if (!eventName || !eventPrice || !eventDate ) {
      return res.status(400).json({
        success: false,
        message: 'Event name,Event price, Event date and Event category  are required'
      });
    }
    const selectedDate = new Date(eventDate);
    if (selectedDate < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Event date must be in the future'
      });
    }

    const conflictingEvent = await event.findOne({
      where: {
        eventDate: selectedDate,
        status: {
          [Op.in]: ['pending', 'confirmed', 'complete','cancelled']
        }
      }
    });
     let totalAmount = parseFloat(eventPrice);
    const securityandcleaning = 300;

     const dayOfWeek = selectedDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
    if (dayOfWeek >= 1 && dayOfWeek <= 4) { // Monday to Thursday
      totalAmount += securityandcleaning; // Cleaning fee
    }
    const createEvent = await event.create({
      eventId:uuidv4(),
      eventName,
      userId,
      eventPrice: totalAmount,
      eventDate: selectedDate,
      startEvent,
      endEvent,
      discountPrice,
      isDrinkIncluded,
      specialRequests: specialRequests || '',
      status: 'pending'
    });
    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: createEvent
    });
      } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const getUserEvents = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, page = 1, limit = 10 } = req.query;

    const whereClause = { userId };
    
    if (status && status !== 'all') {
      whereClause.status = status;
    }

    const offset = (page - 1) * limit;

    const events = await event.findAndCountAll({
     
      include: [{
        model: user,
        as: 'user',
        attributes: ['userId', 'firstName', 'lastName', 'email']
      }],
      order: [['userId', 'firstName','lastName', 'ASC']],
      limit: parseInt(limit),
      offset: offset
    });
    console.log("object:",token);
    res.json({
      success: true,
      data: event.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: events.count,
        pages: Math.ceil(events.count / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching user events:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const getEventById = async (req, res) => {
  try {
    const  {userId} = req.params
   
    const checkEvent = await event.findOne({
      where: {
         userId 
      },
      include: [{
        model: user,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phone']
      }]
    });
    console.log("event:",checkEvent);

    if (!checkEvent) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      data: checkEvent
    });


  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { id:userId } = req.params;
    // const { id: userId } = req.user;

    const updates = req.body;

 
    const updateEvent = await event.findOne({  where: {userId  } });
    const allEvent = await event.findAll();

    if (!updateEvent) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (updateEvent.status === 'confirmed' || updateEvent.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update confirmed or completed events'
      });
    }

  
      // let newDate = new Date(updates.eventDate);

      // console.log("lllk:",newDate);

    //  newDate = JSON.stringify(newDate).split("T")[0]
      const currentDate = JSON.stringify(new Date()).split("T")[0].slice(1)

      if (updates.eventDate <= currentDate) {
        return res.status(400).json({
          success: false,
          message: 'Event date must be in the future'
        });
      }
      
      if(allEvent.some(event => event.eventDate === updates.eventDate && event.startEvent === updates.startEvent  )){
        return res.status(409).json({
          success: false,
          message: 'Selected date is already booked'
        });

      }

      // const conflictingEvent = await event.findOne({
      //   where: {
      //     eventDate: newDate,
      //     status:  'confirmed'
          
      //   }
      // });

      // if (conflictingEvent) {
      //   console.log("yo");
      //   return res.status(409).json({
      //     success: false,
      //     message: 'Selected date is already booked'
      //   });
      // }
  
  
      await event.update({ updates },{where: {userId},
  },
);
    res.json({
      success: true,
      message: 'Event updated successfully',
      data: event
    });

  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const cancelEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { id: userId } = req.user;

    const event = await event.findOne({
      where: {
        id,
        userId 
      }
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // if (event.status === 'confirmed') {
    //   return res.status(400).json({
    //     success: false,
    //     message: 'Cannot cancel confirmed events'
    //   });
    // }

    if (event.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel completed events'
      });
    }
    await event.update({ status: 'cancelled' });

    res.json({
      success: true,
      message: 'Event cancelled successfully'
    });

  } catch (error) {
    console.error('Error cancelling event:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};


module.exports = {
  createEvent,
  getUserEvents,
  getEventById,
  updateEvent,
  cancelEvent
};




  





  


// Event Controller with Sequelize
// I'll create a complete event controller for your event hall booking system using Sequelize. This will include all the necessary CRUD operations and business logic for handling events.

// Event Controller (controllers/eventController.js)
// javascript
// const { Event, User, Booking } = require('../models');
// const { Op } = require('sequelize');

// // Create a new event
// exports.createEvent = async (req, res) => {
//   try {
//     const { 
//       packageName, 
//       price, 
//       eventDate, 
//       duration, 
//       guestCount,
//       specialRequests 
//     } = req.body;

//     // Validate required fields
//     if (!packageName || !price || !eventDate) {
//       return res.status(400).json({
//         success: false,
//         message: 'Package name, price, and event date are required'
//       });
//     }

//     // Check if event date is in the future
//     const selectedDate = new Date(eventDate);
//     if (selectedDate < new Date()) {
//       return res.status(400).json({
//         success: false,
//         message: 'Event date must be in the future'
//       });
//     }

//     // Check for date conflicts (optional based on business rules)
//     const conflictingEvent = await Event.findOne({
//       where: {
//         eventDate: selectedDate,
//         status: {
//           [Op.in]: ['pending', 'confirmed']
//         }
//       }
//     });

//     if (conflictingEvent) {
//       return res.status(409).json({
//         success: false,
//         message: 'Selected date is already booked'
//       });
//     }

//     // Calculate total amount with additional fees
//     let totalAmount = parseFloat(price);
    
//     // Add cleaning fee for weekday events
//     const dayOfWeek = selectedDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
//     if (dayOfWeek >= 1 && dayOfWeek <= 4) { // Monday to Thursday
//       totalAmount += 150; // Cleaning fee
//     }

//     // Create the event
//     const event = await Event.create({
//       packageName,
//       price: totalAmount,
//       eventDate: selectedDate,
//       duration,
//       guestCount: guestCount || 0,
//       specialRequests: specialRequests || '',
//       userId: req.user.id, // Assuming user ID comes from authentication middleware
//       status: 'pending'
//     });

//     res.status(201).json({
//       success: true,
//       message: 'Event created successfully',
//       data: event
//     });

//   } catch (error) {
//     console.error('Error creating event:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };

// // Get all events for a user
// exports.getUserEvents = async (req, res) => {
//   try {
//     const { id: userId } = req.user;
//     const { status, page = 1, limit = 10 } = req.query;

//     const whereClause = { userId };
    
//     // Filter by status if provided
//     if (status && status !== 'all') {
//       whereClause.status = status;
//     }

//     const offset = (page - 1) * limit;

//     const events = await Event.findAndCountAll({
//       where: whereClause,
//       include: [{
//         model: User,
//         as: 'user',
//         attributes: ['id', 'firstName', 'lastName', 'email']
//       }],
//       order: [['eventDate', 'DESC']],
//       limit: parseInt(limit),
//       offset: offset
//     });

//     res.json({
//       success: true,
//       data: events.rows,
//       pagination: {
//         page: parseInt(page),
//         limit: parseInt(limit),
//         total: events.count,
//         pages: Math.ceil(events.count / limit)
//       }
//     });

//   } catch (error) {
//     console.error('Error fetching user events:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };

// // Get event by ID
// exports.getEventById = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { id: userId } = req.user;

//     const event = await Event.findOne({
//       where: {
//         id,
//         userId // Ensure user can only access their own events
//       },
//       include: [{
//         model: User,
//         as: 'user',
//         attributes: ['id', 'firstName', 'lastName', 'email', 'phone']
//       }]
//     });

//     if (!event) {
//       return res.status(404).json({
//         success: false,
//         message: 'Event not found'
//       });
//     }

//     res.json({
//       success: true,
//       data: event
//     });

//   } catch (error) {
//     console.error('Error fetching event:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };

// // Update an event
// exports.updateEvent = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { id: userId } = req.user;
//     const updates = req.body;

//     // Find the event
//     const event = await Event.findOne({
//       where: {
//         id,
//         userId // Ensure user can only update their own events
//       }
//     });

//     if (!event) {
//       return res.status(404).json({
//         success: false,
//         message: 'Event not found'
//       });
//     }

//     // Don't allow updates to confirmed or completed events
//     if (event.status === 'confirmed' || event.status === 'completed') {
//       return res.status(400).json({
//         success: false,
//         message: 'Cannot update confirmed or completed events'
//       });
//     }

//     // If updating eventDate, check for conflicts
//     if (updates.eventDate) {
//       const newDate = new Date(updates.eventDate);
      
//       if (newDate < new Date()) {
//         return res.status(400).json({
//           success: false,
//           message: 'Event date must be in the future'
//         });
//       }

//       const conflictingEvent = await Event.findOne({
//         where: {
//           eventDate: newDate,
//           status: {
//             [Op.in]: ['pending', 'confirmed']
//           },
//           id: {
//             [Op.ne]: id // Exclude current event from conflict check
//           }
//         }
//       });

//       if (conflictingEvent) {
//         return res.status(409).json({
//           success: false,
//           message: 'Selected date is already booked'
//         });
//       }
//     }

//     // Update the event
//     await event.update(updates);

//     res.json({
//       success: true,
//       message: 'Event updated successfully',
//       data: event
//     });

//   } catch (error) {
//     console.error('Error updating event:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };

// // Cancel an event
// exports.cancelEvent = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { id: userId } = req.user;

//     const event = await Event.findOne({
//       where: {
//         id,
//         userId // Ensure user can only cancel their own events
//       }
//     });

//     if (!event) {
//       return res.status(404).json({
//         success: false,
//         message: 'Event not found'
//       });
//     }

//     // Don't allow cancellation of completed events
//     if (event.status === 'completed') {
//       return res.status(400).json({
//         success: false,
//         message: 'Cannot cancel completed events'
//       });
//     }

//     // Update status to cancelled
//     await event.update({ status: 'cancelled' });

//     res.json({
//       success: true,
//       message: 'Event cancelled successfully'
//     });

//   } catch (error) {
//     console.error('Error cancelling event:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };

// // Admin: Get all events
// exports.getAllEvents = async (req, res) => {
//   try {
//     const { status, page = 1, limit = 10, startDate, endDate } = req.query;

//     const whereClause = {};
    
//     // Filter by status if provided
//     if (status && status !== 'all') {
//       whereClause.status = status;
//     }

//     // Filter by date range if provided
//     if (startDate && endDate) {
//       whereClause.eventDate = {
//         [Op.between]: [new Date(startDate), new Date(endDate)]
//       };
//     }

//     const offset = (page - 1) * limit;

//     const events = await Event.findAndCountAll({
//       where: whereClause,
//       include: [{
//         model: User,
//         as: 'user',
//         attributes: ['id', 'firstName', 'lastName', 'email', 'phone']
//       }],
//       order: [['eventDate', 'DESC']],
//       limit: parseInt(limit),
//       offset: offset
//     });

//     res.json({
//       success: true,
//       data: events.rows,
//       pagination: {
//         page: parseInt(page),
//         limit: parseInt(limit),
//         total: events.count,
//         pages: Math.ceil(events.count / limit)
//       }
//     });

//   } catch (error) {
//     console.error('Error fetching all events:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };

// // Admin: Update event status
// exports.updateEventStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { status } = req.body;

//     const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    
//     if (!validStatuses.includes(status)) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid status value'
//       });
//     }

//     const event = await Event.findByPk(id);

//     if (!event) {
//       return res.status(404).json({
//         success: false,
//         message: 'Event not found'
//       });
//     }

//     await event.update({ status });

//     res.json({
//       success: true,
//       message: 'Event status updated successfully',
//       data: event
//     });

//   } catch (error) {
//     console.error('Error updating event status:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };

// // Clean up past events (to be run as a cron job)
// exports.cleanupPastEvents = async () => {
//   try {
//     const yesterday = new Date();
//     yesterday.setDate(yesterday.getDate() - 1);

//     const result = await Event.update(
//       { status: 'completed' },
//       {
//         where: {
//           eventDate: {
//             [Op.lt]: yesterday
//           },
//           status: {
//             [Op.in]: ['pending', 'confirmed']
//           }
//         }
//       }
//     );

//     console.log(`Updated ${result[0]} events to completed status`);
//     return result[0];
//   } catch (error) {
//     console.error('Error cleaning up past events:', error);
//     throw error;
//   }
// };
// Event Model (models/event.js)
// javascript
// 'use strict';
// const { Model } = require('sequelize');

// module.exports = (sequelize, DataTypes) => {
//   class Event extends Model {
//     static associate(models) {
//       Event.belongsTo(models.User, {
//         foreignKey: 'userId',
//         as: 'user'
//       });
//     }
//   }
  
//   Event.init({
//     packageName: {
//       type: DataTypes.STRING,
//       allowNull: false
//     },
//     price: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false
//     },
//     eventDate: {
//       type: DataTypes.DATE,
//       allowNull: false
//     },
//     duration: {
//       type: DataTypes.INTEGER,
//       comment: 'Duration in hours'
//     },
//     guestCount: {
//       type: DataTypes.INTEGER,
//       defaultValue: 0,
//       validate: {
//         max: 100 // Max capacity is 100 guests
//       }
//     },
//     specialRequests: {
//       type: DataTypes.TEXT,
//       allowNull: true
//     },
//     status: {
//       type: DataTypes.ENUM('pending', 'confirmed', 'completed', 'cancelled'),
//       defaultValue: 'pending'
//     },
//     userId: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'Users',
//         key: 'id'
//       }
//     }
//   }, {
//     sequelize,
//     modelName: 'Event',
//     tableName: 'events',
//     indexes: [
//       {
//         fields: ['eventDate', 'status']
//       },
//       {
//         fields: ['userId']
//       }
//     ]
//   });
  
//   return Event;
// };
// Event Routes (routes/events.js)
// javascript
// const express = require('express');
// const router = express.Router();
// const eventController = require('../controllers/eventController');
// const auth = require('../middleware/auth');
// const adminAuth = require('../middleware/adminAuth');

// // User routes
// router.post('/', auth, eventController.createEvent);
// router.get('/my-events', auth, eventController.getUserEvents);
// router.get('/:id', auth, eventController.getEventById);
// router.put('/:id', auth, eventController.updateEvent);
// router.delete('/:id', auth, eventController.cancelEvent);

// // Admin routes
// router.get('/', adminAuth, eventController.getAllEvents);
// router.patch('/:id/status', adminAuth, eventController.updateEventStatus);

// module.exports = router;
// Usage Example
// To use this controller in your Express app:

// javascript
// const express = require('express');
// const app = express();
// const eventRoutes = require('./routes/events');

// // Middleware
// app.use(express.json());

// // Routes
// app.use('/api/events', eventRoutes);

// // Start server
// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });
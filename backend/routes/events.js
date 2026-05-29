// server/routes/events.js
const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const mongoose = require('mongoose');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};
    
    if (status) query.status = status;
    
    const events = await Event.find(query).sort({ date: 1 });
    res.status(200).json({ 
      success: true, 
      count: events.length, 
      data: events 
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('registeredUsers', 'email');
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    res.status(200).json({ success: true, data: event });
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Create new event
// @route   POST /api/events
// @access  Public (Change to admin only in production)
router.post('/', async (req, res) => {
  try {
    console.log('Creating event with data:', req.body);
    const event = await Event.create(req.body);
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    console.error('Error creating event:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        message: messages.join(', ')
      });
    }
    
    res.status(400).json({ 
      success: false, 
      message: error.message || 'Failed to create event'
    });
  }
});

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Public (Change to admin only in production)
router.put('/:id', async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    
    res.status(200).json({ success: true, data: event });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Register for event (Version without authentication - for testing)
// @route   POST /api/events/:id/register
// @access  Public
router.post('/:id/register', async (req, res) => {
  try {
    const { donorName, donorPhone } = req.body;
    const eventId = req.params.id;
    
    // Validate event ID
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ success: false, message: 'Invalid event ID' });
    }
    
    const event = await Event.findById(eventId);
    
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    
    // Check if event is full
    if (event.maxParticipants && event.registeredUsers.length >= event.maxParticipants) {
      return res.status(400).json({ success: false, message: 'Event is full' });
    }
    
    // Create a temporary registration object (store donor info)
    const registration = {
      donorName: donorName || 'Anonymous Donor',
      donorPhone: donorPhone || 'Not provided',
      registeredAt: new Date(),
      registrationId: new mongoose.Types.ObjectId()
    };
    
    // Add to registeredUsers array (modified to store objects instead of ObjectIds)
    event.registeredUsers.push(registration);
    await event.save();
    
    res.status(200).json({ 
      success: true, 
      message: 'Successfully registered for event',
      data: event 
    });
  } catch (error) {
    console.error('Error registering for event:', error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Public (Change to admin only in production)
router.delete('/:id', async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
// with auth register
// // server/routes/events.js
// const express = require('express');
// const router = express.Router();
// const Event = require('../models/Event');

// // @desc    Get all events
// // @route   GET /api/events
// // @access  Public
// router.get('/', async (req, res) => {
//   try {
//     const { status } = req.query;
//     let query = {};
    
//     if (status) query.status = status;
    
//     const events = await Event.find(query).sort({ date: 1 });
//     res.status(200).json({ 
//       success: true, 
//       count: events.length, 
//       data: events 
//     });
//   } catch (error) {
//     console.error('Error fetching events:', error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// // @desc    Get single event
// // @route   GET /api/events/:id
// // @access  Public
// router.get('/:id', async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id).populate('registeredUsers', 'email');
//     if (!event) {
//       return res.status(404).json({ success: false, message: 'Event not found' });
//     }
//     res.status(200).json({ success: true, data: event });
//   } catch (error) {
//     console.error('Error fetching event:', error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// // @desc    Create new event
// // @route   POST /api/events
// // @access  Public (Change to admin only in production)
// router.post('/', async (req, res) => {
//   try {
//     console.log('Creating event with data:', req.body);
//     const event = await Event.create(req.body);
//     res.status(201).json({ success: true, data: event });
//   } catch (error) {
//     console.error('Error creating event:', error);
    
//     if (error.name === 'ValidationError') {
//       const messages = Object.values(error.errors).map(err => err.message);
//       return res.status(400).json({ 
//         success: false, 
//         message: messages.join(', ')
//       });
//     }
    
//     res.status(400).json({ 
//       success: false, 
//       message: error.message || 'Failed to create event'
//     });
//   }
// });

// // @desc    Update event
// // @route   PUT /api/events/:id
// // @access  Public (Change to admin only in production)
// router.put('/:id', async (req, res) => {
//   try {
//     const event = await Event.findByIdAndUpdate(
//       req.params.id,
//       req.body,
//       { new: true, runValidators: true }
//     );
    
//     if (!event) {
//       return res.status(404).json({ success: false, message: 'Event not found' });
//     }
    
//     res.status(200).json({ success: true, data: event });
//   } catch (error) {
//     console.error('Error updating event:', error);
//     res.status(400).json({ success: false, message: error.message });
//   }
// });

// // @desc    Register for event
// // @route   POST /api/events/:id/register
// // @access  Public
// router.post('/:id/register', async (req, res) => {
//   try {
//     const { userId } = req.body;
    
//     if (!userId) {
//       return res.status(400).json({ success: false, message: 'User ID is required' });
//     }
    
//     const event = await Event.findById(req.params.id);
    
//     if (!event) {
//       return res.status(404).json({ success: false, message: 'Event not found' });
//     }
    
//     // Check if already registered
//     if (event.registeredUsers.includes(userId)) {
//       return res.status(400).json({ success: false, message: 'Already registered for this event' });
//     }
    
//     // Check if event is full
//     if (event.maxParticipants && event.registeredUsers.length >= event.maxParticipants) {
//       return res.status(400).json({ success: false, message: 'Event is full' });
//     }
    
//     event.registeredUsers.push(userId);
//     await event.save();
    
//     res.status(200).json({ 
//       success: true, 
//       message: 'Successfully registered for event',
//       data: event 
//     });
//   } catch (error) {
//     console.error('Error registering for event:', error);
//     res.status(400).json({ success: false, message: error.message });
//   }
// });

// // @desc    Delete event
// // @route   DELETE /api/events/:id
// // @access  Public (Change to admin only in production)
// router.delete('/:id', async (req, res) => {
//   try {
//     const event = await Event.findByIdAndDelete(req.params.id);
//     if (!event) {
//       return res.status(404).json({ success: false, message: 'Event not found' });
//     }
//     res.status(200).json({ success: true, data: {} });
//   } catch (error) {
//     console.error('Error deleting event:', error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// module.exports = router;
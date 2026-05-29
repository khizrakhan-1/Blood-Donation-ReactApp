// server/models/Event.js
const mongoose = require('mongoose');

// Schema for temporary registrations (without user authentication)
const registrationSchema = new mongoose.Schema({
  donorName: {
    type: String,
    default: 'Anonymous Donor'
  },
  donorPhone: {
    type: String,
    default: 'Not provided'
  },
  registeredAt: {
    type: Date,
    default: Date.now
  },
  registrationId: {
    type: mongoose.Schema.Types.ObjectId,
    default: () => new mongoose.Types.ObjectId()
  }
});

const eventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add event name'],
    trim: true,
  },
  organizer: {
    type: String,
    required: [true, 'Please add organizer name'],
  },
  date: {
    type: Date,
    required: [true, 'Please add event date'],
  },
  time: {
    type: String,
    required: [true, 'Please add event time'],
  },
  location: {
    type: String,
    required: [true, 'Please add event location'],
  },
  description: {
    type: String,
    default: '',
  },
  imageUrl: {
    type: String,
    default: '',
  },
  maxParticipants: {
    type: Number,
    default: null,
  },
  registeredUsers: [registrationSchema], // Changed from ObjectId references to embedded documents
  status: {
    type: String,
    enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'],
    default: 'Upcoming',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Event', eventSchema);

// // server/models/Event.js
// const mongoose = require('mongoose');

// const eventSchema = new mongoose.Schema({
//   name: {
//     type: String,
//     required: [true, 'Please add event name'],
//     trim: true,
//   },
//   organizer: {
//     type: String,
//     required: [true, 'Please add organizer name'],
//   },
//   date: {
//     type: Date,
//     required: [true, 'Please add event date'],
//   },
//   time: {
//     type: String,
//     required: [true, 'Please add event time'],
//   },
//   location: {
//     type: String,
//     required: [true, 'Please add event location'],
//   },
//   description: {
//     type: String,
//     default: '',
//   },
//   imageUrl: {
//     type: String,
//     default: '',
//   },
//   maxParticipants: {
//     type: Number,
//     default: null,
//   },
//   registeredUsers: [{
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User',
//   }],
//   status: {
//     type: String,
//     enum: ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'],
//     default: 'Upcoming',
//   },
// }, {
//   timestamps: true,
// });

// module.exports = mongoose.model('Event', eventSchema);
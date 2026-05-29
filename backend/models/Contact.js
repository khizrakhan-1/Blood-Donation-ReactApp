// server/models/Contact.js
const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add your name'],
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please add email address'],
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  subject: {
    type: String,
    required: [true, 'Please add subject'],
    enum: [
      'General Inquiry',
      'Donor Registration Help',
      'Blood Request Assistance',
      'Partnership / NGO',
      'Report an Issue',
      'Volunteer'
    ],
  },
  message: {
    type: String,
    required: [true, 'Please add your message'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Read', 'Replied', 'Archived'],
    default: 'Pending',
  },
  repliedAt: {
    type: Date,
  },
  replyMessage: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Contact', contactSchema);
// server/models/Donor.js
const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add donor name'],
    trim: true,
  },
  age: {
    type: Number,
    required: [true, 'Please add age'],
    min: 18,
    max: 65,
  },
  gender: {
    type: String,
    required: [true, 'Please select gender'],
    enum: ['Male', 'Female', 'Other'],
  },
  blood: {
    type: String,
    required: [true, 'Please select blood group'],
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  },
  phone: {
    type: String,
    required: [true, 'Please add phone number'],
    unique: true,
    trim: true,
  },
  city: {
    type: String,
    required: [true, 'Please select city'],
  },
  address: {
    type: String,
    default: '',
  },
  lastDonationDate: {
    type: Date,
    default: null,
  },
  availability: {
    type: String,
    enum: ['Yes, immediately', 'Within 1 month', 'After 3 months', 'Not currently available'],
    default: 'Yes, immediately',
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  donationCount: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true // This automatically handles createdAt and updatedAt
});

// NO pre-save middleware here - it's causing the error

module.exports = mongoose.model('Donor', donorSchema);
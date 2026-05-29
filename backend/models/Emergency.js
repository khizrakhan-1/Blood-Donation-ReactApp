// server/models/Emergency.js
const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  patientName: {
    type: String,
    required: [true, 'Please add patient name'],
    trim: true,
  },
  bloodGroup: {
    type: String,
    required: [true, 'Please select blood group'],
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  },
  hospital: {
    type: String,
    required: [true, 'Please add hospital name'],
    trim: true,
  },
  city: {
    type: String,
    required: [true, 'Please add city'],
    trim: true,
  },
  contactNumber: {
    type: String,
    required: [true, 'Please add contact number'],
    trim: true,
  },
  urgency: {
    type: String,
    enum: ['Critical', 'Urgent', 'Normal'],
    default: 'Critical',
  },
  status: {
    type: String,
    enum: ['Pending', 'Fulfilled', 'Cancelled', 'Expired'],
    default: 'Pending',
  },
  fulfilledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donor',
    default: null,
  },
  fulfilledAt: {
    type: Date,
    default: null,
  },
  notifiedDonors: [{
    type: String,
  }],
  expiresAt: {
    type: Date,
    default: () => new Date(+new Date() + 24 * 60 * 60 * 1000), // 24 hours expiry
  },
}, {
  timestamps: true,
});

// Index for faster queries
emergencySchema.index({ bloodGroup: 1, city: 1, status: 1 });
emergencySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Emergency', emergencySchema);
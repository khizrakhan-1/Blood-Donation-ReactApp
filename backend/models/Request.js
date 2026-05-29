// server/models/Request.js
const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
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
  },
  city: {
    type: String,
    required: [true, 'Please select city'],
  },
  contactNumber: {
    type: String,
    required: [true, 'Please add contact number'],
  },
  urgency: {
    type: String,
    enum: ['Normal', 'Urgent', 'Critical'],
    default: 'Normal',
  },
  notes: {
    type: String,
    default: '',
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
  expiresAt: {
    type: Date,
    default: () => new Date(+new Date() + 7 * 24 * 60 * 60 * 1000), // 7 days expiry
  },
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

module.exports = mongoose.model('Request', requestSchema);
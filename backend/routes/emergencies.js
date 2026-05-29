// server/routes/emergencies.js
const express = require('express');
const router = express.Router();
const Emergency = require('../models/Emergency');
const Donor = require('../models/Donor');

// @desc    Get all emergency requests
// @route   GET /api/emergencies
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { bloodGroup, city, status, page = 1, limit = 50 } = req.query;
    let query = { status: 'Pending' };
    
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (city) query.city = city;
    if (status) query.status = status;
    
    const emergencies = await Emergency.find(query)
      .sort({ createdAt: -1, urgency: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Emergency.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: emergencies.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: emergencies,
    });
  } catch (error) {
    console.error('Error fetching emergencies:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get single emergency request
// @route   GET /api/emergencies/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) {
      return res.status(404).json({ success: false, message: 'Emergency request not found' });
    }
    res.status(200).json({ success: true, data: emergency });
  } catch (error) {
    console.error('Error fetching emergency:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Create new emergency/SOS request
// @route   POST /api/emergencies
// @access  Public
router.post('/', async (req, res) => {
  try {
    console.log('🚨 Received SOS/Emergency request:', req.body);
    
    const emergencyData = {
      patientName: req.body.patientName || req.body.name,
      bloodGroup: req.body.bloodGroup || req.body.blood,
      hospital: req.body.hospital,
      city: req.body.city || 'Not specified',
      contactNumber: req.body.contactNumber || req.body.phone,
      urgency: 'Critical',
      status: 'Pending',
    };
    
    const emergency = await Emergency.create(emergencyData);
    console.log('🚨 SOS request saved:', emergency._id);
    
    // Find matching donors for immediate notification
    const matchingDonors = await Donor.find({
      blood: emergency.bloodGroup,
      city: emergency.city,
      isAvailable: true,
      availability: 'Yes, immediately'
    }).limit(10);
    
    // Log matching donors for notification system
    console.log(`📢 Found ${matchingDonors.length} matching donors in ${emergency.city}`);
    
    // Store notified donors IDs
    emergency.notifiedDonors = matchingDonors.map(d => d.phone);
    await emergency.save();
    
    res.status(201).json({
      success: true,
      message: '🚨 EMERGENCY ALERT SENT! Notifying nearby donors.',
      data: emergency,
      matchingDonorsCount: matchingDonors.length,
    });
  } catch (error) {
    console.error('❌ SOS creation error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to send emergency request'
    });
  }
});

// @desc    Update emergency request
// @route   PUT /api/emergencies/:id
// @access  Public
router.put('/:id', async (req, res) => {
  try {
    const emergency = await Emergency.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!emergency) {
      return res.status(404).json({ success: false, message: 'Emergency request not found' });
    }
    
    res.status(200).json({
      success: true,
      message: 'Emergency request updated successfully',
      data: emergency,
    });
  } catch (error) {
    console.error('Error updating emergency:', error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Mark emergency as fulfilled
// @route   PUT /api/emergencies/:id/fulfill
// @access  Public
router.put('/:id/fulfill', async (req, res) => {
  try {
    const { donorId, donorName } = req.body;
    
    const emergency = await Emergency.findByIdAndUpdate(
      req.params.id,
      {
        status: 'Fulfilled',
        fulfilledBy: donorId,
        fulfilledAt: Date.now(),
      },
      { new: true }
    );
    
    if (!emergency) {
      return res.status(404).json({ success: false, message: 'Emergency request not found' });
    }
    
    // Update donor's donation count if donorId is provided
    if (donorId) {
      await Donor.findByIdAndUpdate(donorId, { $inc: { donationCount: 1 } });
    }
    
    res.status(200).json({
      success: true,
      message: 'Emergency request marked as fulfilled',
      data: emergency,
    });
  } catch (error) {
    console.error('Error fulfilling emergency:', error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Delete emergency request
// @route   DELETE /api/emergencies/:id
// @access  Public (Change to admin only in production)
router.delete('/:id', async (req, res) => {
  try {
    const emergency = await Emergency.findByIdAndDelete(req.params.id);
    if (!emergency) {
      return res.status(404).json({ success: false, message: 'Emergency request not found' });
    }
    res.status(200).json({ success: true, message: 'Emergency request deleted successfully' });
  } catch (error) {
    console.error('Error deleting emergency:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
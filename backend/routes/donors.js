// server/routes/donors.js
const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');
const { protect, authorize } = require('../middleware/auth');

// @desc    Get all donors
// @route   GET /api/donors
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { blood, city, availability } = req.query;
    let query = {};

    if (blood) query.blood = blood;
    if (city) query.city = city;
    if (availability) query.availability = availability;
    if (req.query.isAvailable === 'true') query.isAvailable = true;

    const donors = await Donor.find(query).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: donors.length,
      data: donors,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get single donor
// @route   GET /api/donors/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor not found' });
    }
    res.status(200).json({ success: true, data: donor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// server/routes/donors.js
// server/routes/donors.js (Updated route)
// server/routes/donors.js
// @desc    Create new donor
// @route   POST /api/donors
// @access  Public
router.post('/', async (req, res) => {
  try {
    console.log('Received donor data:', req.body);
    
    // Clean up the data
    const donorData = { ...req.body };
    
    // Handle lastDonationDate - remove if empty or invalid
    if (!donorData.lastDonationDate || donorData.lastDonationDate === 'null' || donorData.lastDonationDate === 'undefined') {
      delete donorData.lastDonationDate;
    }
    
    // Convert age to number if needed
    if (donorData.age && typeof donorData.age === 'string') {
      donorData.age = parseInt(donorData.age);
    }
    
    const donor = await Donor.create(donorData);
    res.status(201).json({ success: true, data: donor });
  } catch (error) {
    console.error('Donor creation error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false, 
        message: 'Phone number already registered. Please use a different number.' 
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        message: messages.join(', ')
      });
    }
    
    res.status(400).json({ 
      success: false, 
      message: error.message || 'Failed to create donor'
    });
  }
});

// @desc    Update donor
// @route   PUT /api/donors/:id
// @access  Public
router.put('/:id', async (req, res) => {
  try {
    const donor = await Donor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor not found' });
    }
    res.status(200).json({ success: true, data: donor });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Delete donor
// @route   DELETE /api/donors/:id
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const donor = await Donor.findByIdAndDelete(req.params.id);
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get donors by blood group
// @route   GET /api/donors/blood/:group
// @access  Public
router.get('/blood/:group', async (req, res) => {
  try {
    const donors = await Donor.find({ 
      blood: req.params.group,
      isAvailable: true 
    });
    res.status(200).json({ success: true, count: donors.length, data: donors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
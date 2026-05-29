// server/routes/requests.js
const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const Donor = require('../models/Donor');

// @desc    Get all requests
// @route   GET /api/requests
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { urgency, city, status } = req.query;
    let query = { status: 'Pending' };

    if (urgency) query.urgency = urgency;
    if (city) query.city = city;
    if (status) query.status = status;

    const requests = await Request.find(query).sort({ 
      urgency: req.query.urgency === 'Critical' ? -1 : 1,
      createdAt: -1 
    });
    
    res.status(200).json({ 
      success: true, 
      count: requests.length, 
      data: requests 
    });
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get single request
// @route   GET /api/requests/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    console.error('Error fetching request:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Create new blood request
// @route   POST /api/requests
// @access  Public
router.post('/', async (req, res) => {
  try {
    console.log('📝 Received request data:', req.body);
    
    const requestData = {
      patientName: req.body.patientName,
      bloodGroup: req.body.bloodGroup,
      hospital: req.body.hospital,
      city: req.body.city,
      contactNumber: req.body.contactNumber,
      urgency: req.body.urgency || 'Normal',
      notes: req.body.notes || '',
      status: 'Pending'
    };
    
    const request = await Request.create(requestData);
    console.log('✅ Request created successfully:', request._id);
    
    // Find matching donors for notification
    const matchingDonors = await Donor.find({ 
      blood: request.bloodGroup,
      city: request.city,
      isAvailable: true 
    });
    
    res.status(201).json({ 
      success: true, 
      data: request,
      matchingDonorsCount: matchingDonors.length 
    });
  } catch (error) {
    console.error('❌ Request creation error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        message: messages.join(', ')
      });
    }
    
    res.status(400).json({ 
      success: false, 
      message: error.message || 'Failed to create request'
    });
  }
});

// @desc    Update request
// @route   PUT /api/requests/:id
// @access  Public
router.put('/:id', async (req, res) => {
  try {
    const request = await Request.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      {
        new: true,
        runValidators: true,
      }
    );
    
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    console.error('Error updating request:', error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Mark request as fulfilled
// @route   PUT /api/requests/:id/fulfill
// @access  Public
router.put('/:id/fulfill', async (req, res) => {
  try {
    const { donorId } = req.body;
    
    const request = await Request.findByIdAndUpdate(
      req.params.id,
      {
        status: 'Fulfilled',
        fulfilledBy: donorId,
        fulfilledAt: Date.now(),
      },
      { new: true }
    );
    
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    
    // Update donor's donation count
    if (donorId) {
      await Donor.findByIdAndUpdate(donorId, { $inc: { donationCount: 1 } });
    }
    
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    console.error('Error fulfilling request:', error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Delete request
// @route   DELETE /api/requests/:id
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const request = await Request.findByIdAndDelete(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error('Error deleting request:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
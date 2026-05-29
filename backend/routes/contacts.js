// server/routes/contacts.js
const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// @desc    Get all contact messages
// @route   GET /api/contacts
// @access  Public (Change to admin only in production)
router.get('/', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let query = {};
    
    if (status) query.status = status;
    
    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Contact.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: contacts.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: contacts,
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get single contact message
// @route   GET /api/contacts/:id
// @access  Public (Change to admin only in production)
router.get('/:id', async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact message not found' });
    }
    res.status(200).json({ success: true, data: contact });
  } catch (error) {
    console.error('Error fetching contact:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Create new contact message
// @route   POST /api/contacts
// @access  Public
router.post('/', async (req, res) => {
  try {
    console.log('📝 Received contact message:', req.body);
    
    const contactData = {
      name: req.body.name,
      phone: req.body.phone || '',
      email: req.body.email,
      subject: req.body.subject,
      message: req.body.message,
      status: 'Pending',
    };
    
    const contact = await Contact.create(contactData);
    console.log('✅ Contact message saved:', contact._id);
    
    // Here you could add email notification to admin
    // sendEmailNotification(contact);
    
    res.status(201).json({
      success: true,
      message: 'Message sent successfully! We will respond within 24 hours.',
      data: contact,
    });
  } catch (error) {
    console.error('❌ Contact creation error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to send message'
    });
  }
});

// @desc    Update contact message status
// @route   PUT /api/contacts/:id
// @access  Public (Change to admin only in production)
router.put('/:id', async (req, res) => {
  try {
    const { status, replyMessage } = req.body;
    const updateData = { status };
    
    if (status === 'Replied' && replyMessage) {
      updateData.repliedAt = Date.now();
      updateData.replyMessage = replyMessage;
    }
    
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact message not found' });
    }
    
    res.status(200).json({
      success: true,
      message: 'Contact message updated successfully',
      data: contact,
    });
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Delete contact message
// @route   DELETE /api/contacts/:id
// @access  Public (Change to admin only in production)
router.delete('/:id', async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact message not found' });
    }
    res.status(200).json({ success: true, message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
// server/routes/users.js (Fixed login - no matchPassword)
const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Simple session storage
const sessions = new Map();

// @desc    Register user
// @route   POST /api/users/register
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    
    console.log('Registration attempt for email:', email);
    
    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists with this email' 
      });
    }
    
    // Validate password length
    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }
    
    // Create user WITHOUT hashing password
    const user = await User.create({
      email,
      password, // Store plain password (ONLY FOR DEVELOPMENT)
      role: role || 'donor',
    });
    
    // Create a simple session
    const sessionId = Date.now().toString() + user._id.toString();
    sessions.set(sessionId, { userId: user._id, email: user.email, role: user.role });
    
    console.log('User created successfully:', user._id);
    
    res.status(201).json({ 
      success: true, 
      message: 'Registration successful!',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      sessionId: sessionId
    });
  } catch (error) {
    console.error('Registration error details:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email already registered' 
      });
    }
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        message: messages.join(', ')
      });
    }
    
    res.status(400).json({ 
      success: false, 
      message: error.message || 'Registration failed' 
    });
  }
});

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('Login attempt for email:', email);
    
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide email and password' 
      });
    }
    
    // Find user by email (include password field since it's select: false)
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
    
    // Simple password comparison (NOT using matchPassword)
    if (user.password !== password) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
    
    // Create a simple session
    const sessionId = Date.now().toString() + user._id.toString();
    sessions.set(sessionId, { 
      userId: user._id, 
      email: user.email, 
      role: user.role 
    });
    
    console.log('User logged in successfully:', user._id);
    
    // Return user info without password
    const userResponse = {
      id: user._id,
      email: user.email,
      role: user.role,
    };
    
    res.status(200).json({ 
      success: true, 
      message: 'Login successful!',
      user: userResponse,
      sessionId: sessionId
    });
  } catch (error) {
    console.error('Login error details:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Login failed' 
    });
  }
});

// @desc    Get current user from session
// @route   GET /api/users/me
// @access  Public (with session)
router.get('/me', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'];
    
    if (!sessionId || !sessions.has(sessionId)) {
      return res.status(401).json({ 
        success: false, 
        message: 'Not authenticated' 
      });
    }
    
    const session = sessions.get(sessionId);
    const user = await User.findById(session.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    
    res.status(200).json({ 
      success: true, 
      data: user 
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// @desc    Logout user
// @route   POST /api/users/logout
// @access  Public
router.post('/logout', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'];
    if (sessionId) {
      sessions.delete(sessionId);
    }
    
    res.status(200).json({ 
      success: true, 
      message: 'Logged out successfully' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

module.exports = router;
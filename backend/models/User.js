// server/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    // Removed select: false to make password always available
  },
  role: {
    type: String,
    enum: ['donor', 'requester', 'admin'],
    default: 'donor',
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  donorProfile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donor',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);

// PASSWORD HASHING - COMMENTED OUT FOR NOW
// Uncomment these lines when you want to enable password hashing
/*
userSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
*/

// Match user entered password - COMMENTED OUT FOR NOW
// Uncomment when you enable password hashing
/*
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
*/
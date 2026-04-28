const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  voterId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'voter'],
    default: 'voter',
  },
  hasVoted: {
    type: Boolean,
    default: false,
  },
  votedFor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Party',
    default: null,
  },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);

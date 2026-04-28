const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { voterId, password } = req.body;

    if (!voterId || !password) {
      return res.status(400).json({ message: 'Please provide voter ID and password' });
    }

    const user = await User.findOne({ voterId });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id, voterId: user.voterId, role: user.role, hasVoted: user.hasVoted },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        voterId: user.voterId,
        role: user.role,
        hasVoted: user.hasVoted,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/create-voter', auth, adminOnly, async (req, res) => {
  try {
    const { name, voterId, password } = req.body;

    if (!name || !voterId || !password) {
      return res.status(400).json({ message: 'Please provide all fields' });
    }

    const existing = await User.findOne({ voterId });
    if (existing) {
      return res.status(400).json({ message: 'Voter ID already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({ name, voterId, password: hashedPassword });
    await user.save();

    res.status(201).json({ message: 'Voter created successfully', user: { name: user.name, voterId: user.voterId } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/voter/:id', auth, adminOnly, async (req, res) => {
  try {
    const voter = await User.findById(req.params.id);
    if (!voter) {
      return res.status(404).json({ message: 'Voter not found' });
    }
    if (voter.role === 'admin') {
      return res.status(403).json({ message: 'Cannot delete admin user' });
    }
    if (voter.hasVoted) {
      return res.status(400).json({ message: 'Cannot delete a voter who has already voted' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Voter deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/voters', auth, adminOnly, async (req, res) => {
  try {
    const voters = await User.find({ role: 'voter' }).select('-password');
    res.json(voters);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

const express = require('express');
const User = require('../models/User');
const Party = require('../models/Party');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/parties', async (req, res) => {
  try {
    const parties = await Party.find();
    res.json(parties);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/cast', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user.hasVoted) {
      return res.status(400).json({ message: 'You have already voted!' });
    }

    const { partyId } = req.body;
    if (!partyId) {
      return res.status(400).json({ message: 'Please select a party' });
    }

    const party = await Party.findById(partyId);
    if (!party) {
      return res.status(404).json({ message: 'Party not found' });
    }

    party.voteCount += 1;
    await party.save();

    user.hasVoted = true;
    user.votedFor = partyId;
    await user.save();

    res.json({ message: 'Vote cast successfully!', party: party.name });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/results', async (req, res) => {
  try {
    const parties = await Party.find().sort({ voteCount: -1 });
    const totalVotes = parties.reduce((sum, p) => sum + p.voteCount, 0);

    const results = parties.map((party) => ({
      _id: party._id,
      name: party.name,
      abbreviation: party.abbreviation,
      symbol: party.symbol,
      color: party.color,
      voteCount: party.voteCount,
      percentage: totalVotes > 0 ? ((party.voteCount / totalVotes) * 100).toFixed(1) : '0.0',
    }));

    res.json({ results, totalVotes });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Party = require('./models/Party');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Party.deleteMany({});
    console.log('Cleared existing data');

    const salt = await bcrypt.genSalt(10);

    await User.create({
      name: 'Admin',
      voterId: 'ADMIN001',
      password: await bcrypt.hash('admin123', salt),
      role: 'admin',
    });
    console.log('Admin user created (voterId: ADMIN001, password: admin123)');

    const voters = [
      { name: 'Rahul Sharma', voterId: 'VOTER001' },
      { name: 'Priya Das', voterId: 'VOTER002' },
      { name: 'Amit Roy', voterId: 'VOTER003' },
      { name: 'Sneha Ghosh', voterId: 'VOTER004' },
      { name: 'Vikram Singh', voterId: 'VOTER005' },
      { name: 'Ananya Banerjee', voterId: 'VOTER006' },
      { name: 'Ravi Kumar', voterId: 'VOTER007' },
      { name: 'Deepa Mondal', voterId: 'VOTER008' },
      { name: 'Suresh Patel', voterId: 'VOTER009' },
      { name: 'Meera Chattopadhyay', voterId: 'VOTER010' },
    ];

    for (const voter of voters) {
      await User.create({
        name: voter.name,
        voterId: voter.voterId,
        password: await bcrypt.hash('vote123', salt),
        role: 'voter',
      });
    }
    console.log(`${voters.length} voter accounts created (password: vote123)`);

    const parties = [
      {
        name: 'Bharatiya Janata Party',
        abbreviation: 'BJP',
        symbol: '🪷',
        color: '#FF6B00',
        description: 'Bharatiya Janata Party - Lotus symbol',
      },
      {
        name: 'All India Trinamool Congress',
        abbreviation: 'TMC',
        symbol: '🌾',
        color: '#2ECC71',
        description: 'All India Trinamool Congress - Grass & Flowers symbol',
      },
      {
        name: 'Communist Party of India (Marxist)',
        abbreviation: 'CPI(M)',
        symbol: '⚒️',
        color: '#E74C3C',
        description: 'Communist Party of India (Marxist) - Hammer & Sickle symbol',
      },
    ];

    await Party.insertMany(parties);
    console.log('3 parties seeded: BJP, TMC, CPI(M)');

    console.log('\n--- Seed Complete ---');
    console.log('Admin: voterId=ADMIN001, password=admin123');
    console.log('Voters: voterId=VOTER001-010, password=vote123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();

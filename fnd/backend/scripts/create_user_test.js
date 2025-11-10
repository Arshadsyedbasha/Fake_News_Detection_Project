require('dotenv').config();
const { connectDB } = require('../config/database');

const run = async () => {
  try {
    await connectDB();
    const User = require('../models/User');

    const payload = {
      firstName: 'Arshad',
      lastName: 'S',
      email: 'arshad@gmail.com',
      password: 'secret123'
    };

    console.log('Creating user with payload:', payload);
    const user = await User.create(payload);
    console.log('User created:', user.getPublicProfile());
    process.exit(0);
  } catch (err) {
    console.error('Create user failed:');
    if (err.name === 'SequelizeUniqueConstraintError') {
      console.error('Unique constraint error:', err.errors.map(e => e.message));
    } else if (err.name === 'SequelizeValidationError') {
      console.error('Validation error:', err.errors.map(e => e.message));
    } else {
      console.error(err);
    }
    process.exit(1);
  }
};

run();

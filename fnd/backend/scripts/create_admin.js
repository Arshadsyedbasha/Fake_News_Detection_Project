require('dotenv').config();
const { connectDB } = require('../config/database');

const run = async () => {
  try {
    await connectDB();
    const User = require('../models/User');

    const [email, password, firstName = 'Admin', lastName = 'User'] = process.argv.slice(2);
    if (!email || !password) {
      console.log('Usage: node scripts/create_admin.js <email> <password> [firstName] [lastName]');
      process.exit(1);
    }

    let user = await User.findByEmail(email);
    if (user) {
      user.role = 'admin';
      if (password) user.password = password;
      await user.save();
      console.log('Admin updated:', user.getPublicProfile());
    } else {
      user = await User.create({ firstName, lastName, email, password, role: 'admin' });
      console.log('Admin created:', user.getPublicProfile());
    }
    process.exit(0);
  } catch (err) {
    console.error('Create admin failed:', err && err.message ? err.message : err);
    process.exit(1);
  }
};

run();





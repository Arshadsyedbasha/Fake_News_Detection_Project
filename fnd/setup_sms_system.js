// Complete setup script for SMS functionality
// Run with: node setup_sms_system.js

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up SMS functionality for FND...\n');

async function setupSMSSystem() {
  try {
    // Step 1: Install dependencies
    console.log('📦 Installing dependencies...');
    try {
      execSync('cd backend && npm install twilio', { stdio: 'inherit' });
      console.log('✅ Twilio dependency installed');
    } catch (error) {
      console.log('⚠️  Could not install Twilio (may already be installed)');
    }

    // Step 2: Check if .env file exists
    console.log('\n🔧 Checking environment configuration...');
    const envPath = path.join(__dirname, 'backend', '.env');
    
    if (!fs.existsSync(envPath)) {
      console.log('📝 Creating .env file...');
      const envContent = `# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=fnd_database

# JWT Secret
JWT_SECRET=your_jwt_secret_here

# Twilio Configuration (Optional - for real SMS)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
`;
      fs.writeFileSync(envPath, envContent);
      console.log('✅ .env file created');
    } else {
      console.log('✅ .env file exists');
    }

    // Step 3: Run database migration
    console.log('\n🗄️  Running database migration...');
    try {
      execSync('cd backend && node scripts/migrate_database.js', { stdio: 'inherit' });
      console.log('✅ Database migration completed');
    } catch (error) {
      console.log('❌ Database migration failed:', error.message);
      console.log('Please check your database connection and run manually:');
      console.log('cd backend && node scripts/migrate_database.js');
    }

    // Step 4: Test subscription creation
    console.log('\n🧪 Testing subscription system...');
    try {
      execSync('node test_subscription.js', { stdio: 'inherit' });
      console.log('✅ Subscription test completed');
    } catch (error) {
      console.log('⚠️  Subscription test failed (backend may not be running)');
    }

    // Step 5: Test SMS service
    console.log('\n📱 Testing SMS service...');
    try {
      execSync('node test_sms.js', { stdio: 'inherit' });
      console.log('✅ SMS service test completed');
    } catch (error) {
      console.log('⚠️  SMS service test failed');
    }

    // Step 6: Provide next steps
    console.log('\n🎉 SMS system setup completed!');
    console.log('\n📋 Next steps:');
    console.log('1. Start the backend server:');
    console.log('   cd backend && npm run dev');
    console.log('');
    console.log('2. Start the frontend:');
    console.log('   npm start');
    console.log('');
    console.log('3. Test subscription with phone number:');
    console.log('   - Go to http://localhost:3000/membership');
    console.log('   - Enter email and phone number');
    console.log('   - Check database for new record');
    console.log('');
    console.log('4. For real SMS (optional):');
    console.log('   - Get Twilio credentials from https://twilio.com');
    console.log('   - Update .env file with your credentials');
    console.log('   - Restart the backend server');
    console.log('');
    console.log('5. Admin panel:');
    console.log('   - Go to http://localhost:3000/admin');
    console.log('   - Send test SMS updates');
    console.log('   - Monitor subscriber statistics');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

// Run setup
setupSMSSystem();




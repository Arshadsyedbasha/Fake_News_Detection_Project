// Simple test script to verify SMS functionality
// Run with: node test_sms.js

const smsService = require('./backend/services/smsService');

async function testSMS() {
  console.log('🧪 Testing SMS Service...\n');

  // Test 1: Phone number validation
  console.log('1. Testing phone number validation:');
  const validNumbers = ['+1234567890', '1234567890', '+919876543210'];
  const invalidNumbers = ['123', 'abc', '', null];

  validNumbers.forEach(num => {
    const isValid = smsService.validatePhoneNumber(num);
    console.log(`   ${num}: ${isValid ? '✅ Valid' : '❌ Invalid'}`);
  });

  invalidNumbers.forEach(num => {
    const isValid = smsService.validatePhoneNumber(num);
    console.log(`   ${num}: ${isValid ? '❌ Should be invalid' : '✅ Correctly invalid'}`);
  });

  // Test 2: Message formatting
  console.log('\n2. Testing message formatting:');
  const sampleNews = [
    {
      title: "Breaking: Major scientific discovery announced",
      prediction: "Real",
      confidence: 95
    },
    {
      title: "Viral social media claim about government",
      prediction: "Fake", 
      confidence: 88
    },
    {
      title: "Weather forecast for next week",
      prediction: "Real",
      confidence: 75
    }
  ];

  const formattedMessage = smsService.formatNewsForSMS(sampleNews);
  console.log('Formatted SMS message:');
  console.log('─'.repeat(50));
  console.log(formattedMessage);
  console.log('─'.repeat(50));
  console.log(`Message length: ${formattedMessage.length} characters`);

  // Test 3: SMS sending (demo mode)
  console.log('\n3. Testing SMS sending (demo mode):');
  const testPhone = '+1234567890';
  const testMessage = 'Test message from FND system';

  try {
    const result = await smsService.sendSMS(testPhone, testMessage);
    console.log(`   Result: ${JSON.stringify(result, null, 2)}`);
  } catch (error) {
    console.log(`   Error: ${error.message}`);
  }

  // Test 4: Welcome SMS
  console.log('\n4. Testing welcome SMS:');
  try {
    const welcomeResult = await smsService.sendWelcomeSMS(testPhone);
    console.log(`   Welcome SMS result: ${JSON.stringify(welcomeResult, null, 2)}`);
  } catch (error) {
    console.log(`   Error: ${error.message}`);
  }

  // Test 5: Daily news SMS
  console.log('\n5. Testing daily news SMS:');
  try {
    const dailyResult = await smsService.sendDailyNewsSMS(testPhone, sampleNews);
    console.log(`   Daily news SMS result: ${JSON.stringify(dailyResult, null, 2)}`);
  } catch (error) {
    console.log(`   Error: ${error.message}`);
  }

  console.log('\n✅ SMS Service test completed!');
  console.log('\n📝 Note: This test runs in demo mode. To test with real SMS:');
  console.log('   1. Set up Twilio account and get credentials');
  console.log('   2. Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER to .env');
  console.log('   3. Restart the application');
}

// Run the test
testSMS().catch(console.error);




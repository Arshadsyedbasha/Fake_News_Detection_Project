// Test script to verify subscription creation works
// Run with: node test_subscription.js

const fetch = require('node-fetch');

const API_BASE = 'http://localhost:5000/api';

async function testSubscription() {
  console.log('🧪 Testing Subscription System...\n');

  // Test 1: Create subscription with email and phone
  console.log('1. Testing subscription creation with phone number:');
  try {
    const response = await fetch(`${API_BASE}/subscription/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'test@example.com',
        phoneNumber: '+1234567890',
        frequency: 'daily',
        categories: ['news', 'politics']
      })
    });

    const result = await response.json();
    console.log(`   Status: ${response.status}`);
    console.log(`   Response:`, JSON.stringify(result, null, 2));

    if (result.success) {
      console.log('   ✅ Subscription created successfully');
    } else {
      console.log('   ❌ Subscription creation failed');
    }
  } catch (error) {
    console.log('   ❌ Error:', error.message);
  }

  // Test 2: Create subscription with email only
  console.log('\n2. Testing subscription creation with email only:');
  try {
    const response = await fetch(`${API_BASE}/subscription/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'test2@example.com',
        frequency: 'daily'
      })
    });

    const result = await response.json();
    console.log(`   Status: ${response.status}`);
    console.log(`   Response:`, JSON.stringify(result, null, 2));

    if (result.success) {
      console.log('   ✅ Email-only subscription created successfully');
    } else {
      console.log('   ❌ Email-only subscription creation failed');
    }
  } catch (error) {
    console.log('   ❌ Error:', error.message);
  }

  // Test 3: Check subscription status
  console.log('\n3. Testing subscription status check:');
  try {
    const response = await fetch(`${API_BASE}/subscription/status?email=test@example.com`);
    const result = await response.json();
    console.log(`   Status: ${response.status}`);
    console.log(`   Response:`, JSON.stringify(result, null, 2));

    if (result.success) {
      console.log('   ✅ Subscription status retrieved successfully');
    } else {
      console.log('   ❌ Subscription status check failed');
    }
  } catch (error) {
    console.log('   ❌ Error:', error.message);
  }

  // Test 4: Test SMS sending (if backend is running)
  console.log('\n4. Testing SMS functionality:');
  try {
    const response = await fetch(`${API_BASE}/sms/send-welcome`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer admin_token' // This will fail but we can see the response
      },
      body: JSON.stringify({
        phoneNumber: '+1234567890'
      })
    });

    const result = await response.json();
    console.log(`   Status: ${response.status}`);
    console.log(`   Response:`, JSON.stringify(result, null, 2));

    if (response.status === 401) {
      console.log('   ⚠️  SMS test requires admin authentication (expected)');
    } else if (result.success) {
      console.log('   ✅ SMS sent successfully');
    } else {
      console.log('   ❌ SMS sending failed');
    }
  } catch (error) {
    console.log('   ❌ Error:', error.message);
  }

  console.log('\n✅ Subscription testing completed!');
  console.log('\n📝 Next steps:');
  console.log('   1. Run: cd backend && node scripts/migrate_database.js');
  console.log('   2. Start backend: cd backend && npm run dev');
  console.log('   3. Test subscription form in browser');
  console.log('   4. Check database for new records');
}

// Run the test
testSubscription().catch(console.error);




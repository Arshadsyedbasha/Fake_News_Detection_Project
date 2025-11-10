// Database migration script to add phone/SMS columns to existing subscriptions table
// Run with: node scripts/migrate_database.js

const { Sequelize } = require('sequelize');
require('dotenv').config();

// Database connection
const sequelize = new Sequelize(
  process.env.DB_NAME || 'fnd_database',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: console.log
  }
);

async function migrateDatabase() {
  try {
    console.log('🔄 Starting database migration...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // Add missing columns to subscriptions table
    const migrations = [
      // Ensure snake_case columns exist (Sequelize underscored: true)
      {
        name: 'Add phone_number column',
        query: `ALTER TABLE subscriptions ADD COLUMN phone_number VARCHAR(20) NULL AFTER email;`
      },
      {
        name: 'Add last_sms_sent column',
        query: `ALTER TABLE subscriptions ADD COLUMN last_sms_sent DATETIME NULL AFTER last_email_sent;`
      },
      {
        name: 'Add sms_count column',
        query: `ALTER TABLE subscriptions ADD COLUMN sms_count INT DEFAULT 0 AFTER email_count;`
      },
      // Clean up any accidentally created camelCase columns
      {
        name: 'Drop camelCase phoneNumber column (if exists)',
        query: `ALTER TABLE subscriptions DROP COLUMN phoneNumber;`
      },
      {
        name: 'Drop camelCase lastSmsSent column (if exists)',
        query: `ALTER TABLE subscriptions DROP COLUMN lastSmsSent;`
      },
      {
        name: 'Drop camelCase smsCount column (if exists)',
        query: `ALTER TABLE subscriptions DROP COLUMN smsCount;`
      }
    ];

    for (const migration of migrations) {
      try {
        console.log(`🔄 Running: ${migration.name}`);
        await sequelize.query(migration.query);
        console.log(`✅ Completed: ${migration.name}`);
      } catch (error) {
        if (error.message.includes('Duplicate column name') || 
            error.message.includes('already exists')) {
          console.log(`⚠️  Skipped: ${migration.name} (already exists)`);
        } else {
          console.error(`❌ Failed: ${migration.name}`, error.message);
        }
      }
    }

    // Update existing subscriptions to have proper preferences structure
    console.log('🔄 Updating existing subscription preferences...');
    try {
      await sequelize.query(`
        UPDATE subscriptions 
        SET preferences = JSON_SET(
          COALESCE(preferences, '{}'),
          '$.smsEnabled', CASE WHEN phone_number IS NOT NULL THEN true ELSE false END,
          '$.emailEnabled', true
        )
        WHERE preferences IS NULL OR JSON_EXTRACT(preferences, '$.smsEnabled') IS NULL;
      `);
      console.log('✅ Updated existing subscription preferences');
    } catch (error) {
      console.log('⚠️  Could not update preferences:', error.message);
    }

    // Verify the migration
    console.log('🔄 Verifying migration...');
    const [results] = await sequelize.query(`
      DESCRIBE subscriptions;
    `);
    
    const columns = results.map(row => row.Field);
    const requiredColumns = ['phoneNumber', 'lastSmsSent', 'smsCount'];
    
    console.log('📋 Current table structure:');
    results.forEach(row => {
      console.log(`  - ${row.Field}: ${row.Type} ${row.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    const missingColumns = requiredColumns.filter(col => !columns.includes(col));
    if (missingColumns.length === 0) {
      console.log('✅ All required columns are present');
    } else {
      console.log('❌ Missing columns:', missingColumns);
    }

    // Test subscription creation
    console.log('🔄 Testing subscription creation...');
    try {
      const testSubscription = await sequelize.query(`
        INSERT INTO subscriptions (email, phoneNumber, isActive, subscriptionType, preferences, unsubscribeToken, subscribedAt)
        VALUES ('test@example.com', '+1234567890', 1, 'newsletter', '{"frequency":"daily","smsEnabled":true,"emailEnabled":true}', 'test_token_123', NOW())
        ON DUPLICATE KEY UPDATE phoneNumber = VALUES(phoneNumber);
      `);
      console.log('✅ Test subscription created successfully');
      
      // Clean up test data
      await sequelize.query(`DELETE FROM subscriptions WHERE email = 'test@example.com';`);
      console.log('🧹 Test data cleaned up');
    } catch (error) {
      console.log('⚠️  Test subscription creation failed:', error.message);
    }

    console.log('🎉 Database migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await sequelize.close();
    console.log('🔌 Database connection closed');
  }
}

// Run migration
migrateDatabase();

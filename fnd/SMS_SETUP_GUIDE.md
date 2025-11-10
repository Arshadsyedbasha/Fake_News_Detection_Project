# SMS Setup Guide for FND

This guide explains how to set up SMS functionality for the Fake News Detection (FND) system using Twilio.

## Features Added

✅ **Phone Number Collection**: Users can now provide their phone number during subscription
✅ **SMS Notifications**: Daily news updates sent via SMS
✅ **Welcome SMS**: New subscribers receive a welcome SMS
✅ **Admin SMS Management**: Admins can send SMS updates manually
✅ **SMS Statistics**: Track SMS delivery and subscriber engagement

## Setup Instructions

### 1. Twilio Account Setup

1. **Create a Twilio Account**:
   - Go to [https://www.twilio.com](https://www.twilio.com)
   - Sign up for a free account
   - Verify your phone number

2. **Get Your Credentials**:
   - Go to the Twilio Console Dashboard
   - Find your Account SID and Auth Token
   - Purchase a phone number for sending SMS

### 2. Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890

# Other existing variables...
JWT_SECRET=your_jwt_secret
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=fnd_database
```

### 3. Install Twilio SDK

The Twilio SDK is already included in the backend dependencies. If you need to install it manually:

```bash
cd backend
npm install twilio
```

### 4. Database Migration

The database schema has been updated to include phone number fields. Run the following to update your database:

```bash
# The new fields will be automatically added when you restart the application
# Fields added:
# - phoneNumber (VARCHAR)
# - lastSmsSent (DATETIME)
# - smsCount (INTEGER)
# - preferences.smsEnabled (BOOLEAN)
```

### 5. Test SMS Functionality

Run the test script to verify everything is working:

```bash
cd fnd
node test_sms.js
```

## Usage

### For Users

1. **Subscribe with Phone Number**:
   - Go to the Membership page (`/membership`)
   - Enter both email and phone number
   - Click "Subscribe to Newsletter & SMS"

2. **Receive Notifications**:
   - Daily news updates via SMS at 9 AM
   - Breaking news alerts for important stories
   - Welcome SMS upon subscription

### For Admins

1. **Send SMS Updates**:
   - Go to Admin Panel (`/admin`)
   - Click "Send SMS Update" to send daily news
   - View SMS statistics in the dashboard

2. **Monitor Subscribers**:
   - View subscriber phone numbers
   - Track SMS delivery counts
   - Manage subscriber preferences

## API Endpoints

### SMS Routes

- `POST /api/sms/send` - Send SMS to specific number (Admin)
- `POST /api/sms/send-daily-news` - Send daily news to all subscribers (Admin)
- `POST /api/sms/send-welcome` - Send welcome SMS (Admin)
- `POST /api/sms/send-breaking-news` - Send breaking news alert (Admin)
- `GET /api/sms/stats` - Get SMS statistics (Admin)

### Updated Subscription Routes

- `POST /api/subscription/subscribe` - Now accepts `phoneNumber` parameter
- `GET /api/subscription/subscribers` - Returns phone numbers and SMS stats

## SMS Message Format

### Daily News SMS
```
📰 FND Daily News Update:

1. Breaking: Major scientific discovery announced
✅ VERIFIED (95%)

2. Viral social media claim about government
🚨 FAKE (88%)

3. Weather forecast for next week
✅ VERIFIED (75%)

Visit fnd.com for full details
```

### Welcome SMS
```
📱 Welcome to FND!

You'll now receive daily news updates and breaking news alerts via SMS.

Stay informed, stay vigilant against fake news!

Reply STOP to unsubscribe.
```

### Breaking News Alert
```
🚨 FND Breaking News Alert:

Breaking: Major scientific discovery announced

✅ VERIFIED NEWS (95% confidence)

Visit fnd.com for details
```

## Configuration Options

### SMS Preferences

Users can have different notification preferences:

```javascript
preferences: {
  frequency: 'daily',        // 'daily', 'weekly', 'monthly'
  categories: [],            // News categories
  language: 'en',            // Language preference
  smsEnabled: true,          // Enable/disable SMS
  emailEnabled: true         // Enable/disable email
}
```

### Rate Limiting

- SMS sending is rate-limited to prevent abuse
- Maximum 1600 characters per SMS message
- Phone number validation ensures proper format

## Troubleshooting

### Common Issues

1. **SMS Not Sending**:
   - Check Twilio credentials in `.env`
   - Verify phone number format
   - Check Twilio account balance

2. **Invalid Phone Numbers**:
   - Ensure phone numbers include country code
   - Format: `+1234567890` or `1234567890`

3. **Database Errors**:
   - Run database migration
   - Check database connection
   - Verify table structure

### Debug Mode

Enable debug logging by setting:

```env
NODE_ENV=development
```

This will show detailed SMS sending logs in the console.

## Cost Considerations

- Twilio charges per SMS sent
- Free tier includes limited SMS credits
- Monitor usage in Twilio Console
- Consider implementing rate limiting for production

## Security Notes

- Phone numbers are stored securely in the database
- SMS content is validated before sending
- Admin access required for SMS management
- Unsubscribe functionality available

## Future Enhancements

- [ ] SMS templates customization
- [ ] Scheduled SMS sending
- [ ] SMS delivery status tracking
- [ ] Multi-language SMS support
- [ ] SMS analytics and reporting
- [ ] Two-way SMS for user interaction

## Support

For issues related to:
- **Twilio**: Check [Twilio Documentation](https://www.twilio.com/docs)
- **FND System**: Check the main README.md
- **Database**: Check database setup guide

---

**Note**: This SMS functionality is currently in demo mode. To enable real SMS sending, configure your Twilio credentials as described above.




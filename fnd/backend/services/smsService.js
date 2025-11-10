// SMS Service for sending notifications via Twilio
// This service handles SMS sending for daily news updates and alerts

const twilio = require('twilio');

class SMSService {
  constructor() {
    // Twilio configuration from environment variables
    this.accountSid = process.env.TWILIO_ACCOUNT_SID;
    this.authToken = process.env.TWILIO_AUTH_TOKEN;
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER;
    
    // Initialize Twilio client if credentials are available
    this.client = null;
    if (this.accountSid && this.authToken) {
      this.client = twilio(this.accountSid, this.authToken);
    } else {
      console.warn('Twilio credentials not found. SMS service will run in demo mode.');
    }
  }

  // Format news for SMS (keep it concise due to SMS character limits)
  formatNewsForSMS(newsItems) {
    if (!newsItems || newsItems.length === 0) {
      return "📰 FND Daily News: No updates today. Stay vigilant against fake news!";
    }

    let smsContent = "📰 FND Daily News Update:\n\n";
    
    // Add top 3 news items (SMS has character limits)
    const topNews = newsItems.slice(0, 3);
    
    topNews.forEach((item, index) => {
      const title = item.title || item.headline || 'News Update';
      const prediction = item.prediction || 'Unknown';
      const confidence = item.confidence || 0;
      
      // Truncate title if too long
      const shortTitle = title.length > 50 ? title.substring(0, 47) + '...' : title;
      
      const status = prediction === 'Fake' ? '🚨 FAKE' : '✅ VERIFIED';
      
      smsContent += `${index + 1}. ${shortTitle}\n${status} (${confidence.toFixed(0)}%)\n\n`;
    });
    
    smsContent += "Visit fnd.com for full details";
    
    return smsContent;
  }

  // Send SMS via Twilio
  async sendSMS(phoneNumber, message) {
    if (!this.client) {
      console.log(`[DEMO SMS] To: ${phoneNumber}`);
      console.log(`[DEMO SMS] Message: ${message}`);
      return { 
        success: true, 
        messageId: 'demo_' + Date.now(),
        status: 'demo'
      };
    }

    try {
      // Validate phone number format
      if (!this.validatePhoneNumber(phoneNumber)) {
        throw new Error('Invalid phone number format');
      }

      const messageResponse = await this.client.messages.create({
        body: message,
        from: this.fromNumber,
        to: phoneNumber
      });

      console.log(`SMS sent successfully to ${phoneNumber}. SID: ${messageResponse.sid}`);
      
      return {
        success: true,
        messageId: messageResponse.sid,
        status: messageResponse.status
      };
    } catch (error) {
      console.error('Error sending SMS via Twilio:', error);
      return {
        success: false,
        error: error.message || 'Failed to send SMS'
      };
    }
  }

  // Send daily news SMS to a subscriber
  async sendDailyNewsSMS(phoneNumber, newsItems) {
    if (!phoneNumber) {
      return { success: false, error: 'Phone number is required' };
    }

    try {
      const message = this.formatNewsForSMS(newsItems);
      const result = await this.sendSMS(phoneNumber, message);
      
      if (result.success) {
        console.log(`Daily news SMS sent to ${phoneNumber}`);
      }
      
      return result;
    } catch (error) {
      console.error('Error sending daily news SMS:', error);
      return { success: false, error: error.message };
    }
  }

  // Send breaking news alert SMS
  async sendBreakingNewsAlert(phoneNumber, newsItem) {
    if (!phoneNumber) {
      return { success: false, error: 'Phone number is required' };
    }

    try {
      const title = newsItem.title || newsItem.headline || 'Breaking News';
      const prediction = newsItem.prediction || 'Unknown';
      const confidence = newsItem.confidence || 0;
      
      const status = prediction === 'Fake' ? '🚨 FAKE NEWS ALERT' : '✅ VERIFIED NEWS';
      
      const message = `🚨 FND Breaking News Alert:\n\n${title}\n\n${status} (${confidence.toFixed(0)}% confidence)\n\nVisit fnd.com for details`;
      
      const result = await this.sendSMS(phoneNumber, message);
      
      if (result.success) {
        console.log(`Breaking news alert sent to ${phoneNumber}`);
      }
      
      return result;
    } catch (error) {
      console.error('Error sending breaking news alert:', error);
      return { success: false, error: error.message };
    }
  }

  // Send welcome SMS to new subscriber
  async sendWelcomeSMS(phoneNumber) {
    if (!phoneNumber) {
      return { success: false, error: 'Phone number is required' };
    }

    try {
      const message = `📱 Welcome to FND!\n\nYou'll now receive daily news updates and breaking news alerts via SMS.\n\nStay informed, stay vigilant against fake news!\n\nReply STOP to unsubscribe.`;
      
      const result = await this.sendSMS(phoneNumber, message);
      
      if (result.success) {
        console.log(`Welcome SMS sent to ${phoneNumber}`);
      }
      
      return result;
    } catch (error) {
      console.error('Error sending welcome SMS:', error);
      return { success: false, error: error.message };
    }
  }

  // Validate phone number format
  validatePhoneNumber(phoneNumber) {
    if (!phoneNumber) return false;
    
    // Basic phone number validation (international format)
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phoneNumber);
  }

  // Format phone number for display
  formatPhoneNumber(phoneNumber) {
    if (!phoneNumber) return '';
    
    // Add + if not present and format for display
    if (!phoneNumber.startsWith('+')) {
      return '+' + phoneNumber;
    }
    return phoneNumber;
  }

  // Send bulk SMS to multiple subscribers
  async sendBulkSMS(subscribers, message) {
    if (!subscribers || subscribers.length === 0) {
      return { success: false, error: 'No subscribers provided' };
    }

    const results = [];
    const phoneNumbers = subscribers
      .filter(sub => sub.phoneNumber && sub.isActive)
      .map(sub => sub.phoneNumber);

    if (phoneNumbers.length === 0) {
      return { success: true, sentCount: 0, message: 'No active subscribers with phone numbers' };
    }

    // Send SMS to all phone numbers
    const smsPromises = phoneNumbers.map(phoneNumber => 
      this.sendSMS(phoneNumber, message)
    );

    try {
      const smsResults = await Promise.allSettled(smsPromises);
      
      const successCount = smsResults.filter(result => 
        result.status === 'fulfilled' && result.value.success
      ).length;

      const failedCount = smsResults.length - successCount;

      console.log(`Bulk SMS completed: ${successCount} sent, ${failedCount} failed`);

      return {
        success: true,
        sentCount: successCount,
        failedCount: failedCount,
        totalSubscribers: phoneNumbers.length
      };
    } catch (error) {
      console.error('Error in bulk SMS sending:', error);
      return { success: false, error: error.message };
    }
  }
}

// Create and export a singleton instance
const smsService = new SMSService();
module.exports = smsService;




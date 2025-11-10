// SMS Service for sending daily news notifications
// This service integrates with Twilio for SMS functionality

class SMSService {
  constructor() {
    // Twilio configuration - these would be environment variables in production
    this.accountSid = process.env.REACT_APP_TWILIO_ACCOUNT_SID || 'your_twilio_account_sid';
    this.authToken = process.env.REACT_APP_TWILIO_AUTH_TOKEN || 'your_twilio_auth_token';
    this.fromNumber = process.env.REACT_APP_TWILIO_PHONE_NUMBER || '+1234567890';
    
    // For demo purposes, we'll use a mock service
    this.isDemoMode = true;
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

  // Send SMS via Twilio (production)
  async sendSMSViaTwilio(phoneNumber, message) {
    if (this.isDemoMode) {
      console.log(`[DEMO SMS] To: ${phoneNumber}`);
      console.log(`[DEMO SMS] Message: ${message}`);
      return { success: true, messageId: 'demo_' + Date.now() };
    }

    try {
      const response = await fetch('/api/sms/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: phoneNumber,
          message: message
        })
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error sending SMS via Twilio:', error);
      return { success: false, error: error.message };
    }
  }

  // Send daily news SMS to a subscriber
  async sendDailyNewsSMS(phoneNumber, newsItems) {
    if (!phoneNumber) {
      return { success: false, error: 'Phone number is required' };
    }

    try {
      const message = this.formatNewsForSMS(newsItems);
      const result = await this.sendSMSViaTwilio(phoneNumber, message);
      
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
      
      const result = await this.sendSMSViaTwilio(phoneNumber, message);
      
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
      
      const result = await this.sendSMSViaTwilio(phoneNumber, message);
      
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
}

// Create and export a singleton instance
const smsService = new SMSService();
export default smsService;


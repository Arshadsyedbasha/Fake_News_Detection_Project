import emailjs from 'emailjs-com';

class EmailService {
  constructor() {
    // EmailJS Configuration
    this.serviceId = "service_k65qz6r";
    this.templateId = "template_a0o1hdn";
    this.publicKey = "K_g1LxxKDQ1DAg0oZ";
    
    // Initialize EmailJS
    this.initialize();
  }

  // Initialize EmailJS with public key
  initialize() {
    try {
      emailjs.init(this.publicKey);
      console.log('EmailJS initialized successfully');
    } catch (error) {
      console.error('Failed to initialize EmailJS:', error);
    }
  }

  // Send welcome email to new subscriber
  async sendWelcomeEmail(email, name = 'FND Subscriber') {
    try {
      const templateParams = {
        user_email: email,
        to_name: name,
        from_name: 'FND Team',
        message: this.getWelcomeMessage(),
        subject: 'Welcome to FND Membership! 🎉'
      };

      const result = await emailjs.send(
        this.serviceId,
        this.templateId,
        templateParams,
        this.publicKey
      );

      console.log('Welcome email sent successfully:', result);
      return { success: true, result };
    } catch (error) {
      console.error('Error sending welcome email:', error);
      return { success: false, error: error.message };
    }
  }

  // Send news update email
  async sendNewsUpdateEmail(email, newsArticles, name = 'FND Subscriber') {
    try {
      const templateParams = {
        user_email: email,
        to_name: name,
        from_name: 'FND Team',
        message: this.formatNewsForEmail(newsArticles),
        subject: 'FND Daily News Update',
        news_count: newsArticles.length
      };

      const result = await emailjs.send(
        this.serviceId,
        this.templateId,
        templateParams,
        this.publicKey
      );

      console.log('News update email sent successfully:', result);
      return { success: true, result };
    } catch (error) {
      console.error('Error sending news update email:', error);
      return { success: false, error: error.message };
    }
  }

  // Send custom email
  async sendCustomEmail(email, subject, message, name = 'FND Subscriber') {
    try {
      const templateParams = {
        user_email: email,
        to_name: name,
        from_name: 'FND Team',
        message: message,
        subject: subject
      };

      const result = await emailjs.send(
        this.serviceId,
        this.templateId,
        templateParams,
        this.publicKey
      );

      console.log('Custom email sent successfully:', result);
      return { success: true, result };
    } catch (error) {
      console.error('Error sending custom email:', error);
      return { success: false, error: error.message };
    }
  }

  // Send contact form email
  async sendContactEmail(formData) {
    try {
      const templateParams = {
        user_email: formData.email,
        to_name: 'FND Team',
        from_name: formData.name || 'Anonymous',
        message: formData.message,
        subject: `Contact Form: ${formData.subject || 'General Inquiry'}`,
        reply_to: formData.email
      };

      const result = await emailjs.send(
        this.serviceId,
        this.templateId,
        templateParams,
        this.publicKey
      );

      console.log('Contact email sent successfully:', result);
      return { success: true, result };
    } catch (error) {
      console.error('Error sending contact email:', error);
      return { success: false, error: error.message };
    }
  }

  // Get welcome message template
  getWelcomeMessage() {
    return `Welcome to FND Membership!

Thank you for subscribing to our newsletter. You will now receive:

📰 Daily News Updates - Latest verified news stories and fact-checks
🛡️ Fake News Alerts - Immediate notifications when we debunk viral fake news
📊 Weekly Digest - Comprehensive summary of trending stories

Your subscription is now active and you'll receive your first news update tomorrow at 9 AM.

Stay informed and help fight fake news!

Best regards,
The FND Team`;
  }

  // Format news articles for email
  formatNewsForEmail(articles) {
    const topArticles = articles.slice(0, 5); // Send top 5 articles
    const currentDate = new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    let emailContent = `🗞️ FND Daily News Update - ${currentDate}\n\n`;
    emailContent += `Here are today's top verified news stories from India:\n\n`;
    
    topArticles.forEach((article, index) => {
      emailContent += `📰 ${index + 1}. ${article.title}\n`;
      if (article.description) {
        emailContent += `   ${article.description.substring(0, 200)}...\n`;
      }
      if (article.source_id) {
        emailContent += `   Source: ${article.source_id}\n`;
      }
      emailContent += `   🔗 Read more: ${article.link}\n\n`;
    });

    emailContent += `🛡️ Remember: Always verify news from multiple sources before sharing.\n`;
    emailContent += `📧 You're receiving this because you subscribed to FND Membership.\n\n`;
    emailContent += `Stay informed and help fight fake news!\n\n`;
    emailContent += `Best regards,\nThe FND Team`;
    
    return emailContent;
  }

  // Test email functionality
  async testEmail(email) {
    try {
      const testMessage = `This is a test email from FND.

If you're receiving this email, the EmailJS integration is working correctly!

Test Details:
- Time: ${new Date().toLocaleString()}
- Service: ${this.serviceId}
- Template: ${this.templateId}

Best regards,
FND Team`;

      const result = await this.sendCustomEmail(
        email,
        'FND Email Test',
        testMessage
      );

      return result;
    } catch (error) {
      console.error('Error in test email:', error);
      return { success: false, error: error.message };
    }
  }

  // Get service configuration
  getConfig() {
    return {
      serviceId: this.serviceId,
      templateId: this.templateId,
      publicKey: this.publicKey
    };
  }

  // Validate email address
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Send bulk emails (for newsletters)
  async sendBulkEmails(emails, subject, message) {
    const results = [];
    
    for (const email of emails) {
      try {
        const result = await this.sendCustomEmail(email, subject, message);
        results.push({ email, success: result.success, error: result.error });
        
        // Add delay between emails to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        results.push({ email, success: false, error: error.message });
      }
    }
    
    return results;
  }
}

// Create and export a singleton instance
const emailService = new EmailService();
export default emailService;


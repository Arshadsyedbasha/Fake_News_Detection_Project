import emailService from './emailService';
import smsService from './smsService';

class SubscriptionService {
  constructor() {
    this.serviceId = "service_k65qz6r";
    this.templateId = "template_a0o1hdn";
    this.publicKey = "K_g1LxxKDQ1DAg0oZ";
    this.subscribersKey = 'fnd_subscribers';
  }

  // Get all subscribers from localStorage
  // Get all subscribers (admin) from backend API
  async getSubscribers() {
    try {
      const token = window.localStorage.getItem('fnd_token');
      const res = await fetch('/api/subscription/subscribers', { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401 || res.status === 403) {
        return { unauthorized: true };
      }
      const data = await res.json();
      if (data.success) return data.data.subscribers;
      return [];
    } catch (error) {
      console.error('Error getting subscribers from API:', error);
      return [];
    }
  }

  // Add a new subscriber (calls backend public API)
  async addSubscriber(email, frequency = 'daily', categories = [], phoneNumber = '') {
    try {
      const res = await fetch('/api/subscription/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, frequency, categories, phoneNumber })
      });

      const data = await res.json().catch(() => null);

      // Consider 200/201 as success, even if body lacks success flag
      if (res.ok && (!data || data.success !== false)) {
        // update localStorage cache for quick client checks
        try {
          const raw = localStorage.getItem(this.subscribersKey);
          const subscribers = raw ? JSON.parse(raw) : [];
          const existing = subscribers.find(s => s.email === email);
          const now = new Date().toISOString();
          if (existing) {
            existing.isActive = true;
            existing.subscribedAt = now;
          } else {
            subscribers.push({ 
              email, 
              phoneNumber, 
              isActive: true, 
              subscribedAt: now, 
              lastEmailSent: null,
              lastSmsSent: null 
            });
          }
          localStorage.setItem(this.subscribersKey, JSON.stringify(subscribers));
        } catch (e) {
          // non-fatal localStorage update failure
          console.warn('Unable to update local subscriber cache:', e.message || e);
        }

        return { success: true, message: (data && data.message) || 'Subscribed' };
      }

      // If not ok, verify if it actually subscribed on the server
      const status = await this.getStatus(email).catch(() => null);
      if (status && status.exists) {
        return { success: true, message: 'Subscribed' };
      }

      return { success: false, message: (data && (data.message || data.error)) || 'Failed to subscribe' };
    } catch (error) {
      console.error('Error adding subscriber via API:', error);
      return { success: false, message: error.message || 'Network error' };
    }
  }

  // Remove a subscriber
  // Remove a subscriber (admin)
  async removeSubscriber(email) {
    try {
      const token = window.localStorage.getItem('fnd_token');
      const res = await fetch('/api/subscription/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ email }) });
      const data = await res.json();
      return data.success;
    } catch (error) {
      console.error('Error removing subscriber via API:', error);
      return false;
    }
  }

  // Get current subscription status (by token or by email)
  async getStatus(email) {
    try {
      const params = email ? `?email=${encodeURIComponent(email)}` : '';
      const headers = { };
      const token = window.localStorage.getItem('fnd_token');
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`/api/subscription/status${params}`, { headers });
      const data = await res.json().catch(() => null);

      if (res.ok && data && data.success) {
        return { exists: true, ...data.status };
      }

      if (res.status === 404) {
        return { exists: false };
      }

      return { error: (data && (data.message || data.error)) || 'Failed to fetch status' };
    } catch (error) {
      console.error('Error fetching subscription status:', error);
      return { error: error.message || 'Network error' };
    }
  }

  // Check if email is subscribed (quick localStorage check)
  isSubscribed(email) {
    try {
      const raw = localStorage.getItem(this.subscribersKey);
      if (!raw) return false;
      const subscribers = JSON.parse(raw);
      return subscribers.some(sub => sub.email === email && sub.isActive);
    } catch (e) {
      console.error('Error checking subscription locally:', e);
      return false;
    }
  }

  // Send welcome email to new subscriber
  async sendWelcomeEmail(email) {
    try {
      const result = await emailService.sendWelcomeEmail(email);
      return result.success;
    } catch (error) {
      console.error('Error sending welcome email:', error);
      return false;
    }
  }

  // Send welcome SMS to new subscriber
  async sendWelcomeSMS(phoneNumber) {
    try {
      const result = await smsService.sendWelcomeSMS(phoneNumber);
      return result.success;
    } catch (error) {
      console.error('Error sending welcome SMS:', error);
      return false;
    }
  }

  // Send news update email to all subscribers
  // Trigger backend to send news update to subscribers (admin)
  async sendNewsUpdate() {
    try {
      const token = window.localStorage.getItem('fnd_token');
      const res = await fetch('/api/subscription/send-test', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      return data;
    } catch (error) {
      console.error('Error triggering news update via API:', error);
      return { success: false, error: error.message };
    }
  }


  // Update subscribers with new timestamps
  updateSubscribersTimestamps(updatedSubscribers) {
    try {
      const allSubscribers = this.getSubscribers();
      
      updatedSubscribers.forEach(updatedSub => {
        const index = allSubscribers.findIndex(sub => sub.email === updatedSub.email);
        if (index >= 0) {
          allSubscribers[index] = updatedSub;
        }
      });

      localStorage.setItem(this.subscribersKey, JSON.stringify(allSubscribers));
    } catch (error) {
      console.error('Error updating subscriber timestamps:', error);
    }
  }

  // Get subscription statistics
  // Get subscription statistics from backend (admin)
  async getStats() {
    try {
      const token = window.localStorage.getItem('fnd_token');
      const res = await fetch('/api/subscription/stats', { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401 || res.status === 403) {
        return { unauthorized: true };
      }
      const data = await res.json();
      if (data.success) return data.stats;
      return { total: 0, active: 0, emailsSentToday: 0 };
    } catch (error) {
      console.error('Error fetching stats from API:', error);
      return { total: 0, active: 0, emailsSentToday: 0 };
    }
  }

  // Schedule daily news updates (this would typically be handled by a backend service)
  scheduleDailyUpdates() {
    // In a real application, this would be handled by a backend cron job
    // For now, we'll simulate this functionality
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0); // 9 AM daily

    const timeUntilTomorrow = tomorrow.getTime() - now.getTime();
    
    setTimeout(() => {
      this.triggerDailyUpdate();
      // Schedule the next day
      this.scheduleDailyUpdates();
    }, timeUntilTomorrow);
  }

  // Send daily news SMS to all subscribers with phone numbers
  async sendDailyNewsSMS(newsItems) {
    try {
      const subscribers = await this.getSubscribers();
      const smsPromises = [];
      
      subscribers.forEach(subscriber => {
        if (subscriber.phoneNumber && subscriber.isActive) {
          smsPromises.push(
            smsService.sendDailyNewsSMS(subscriber.phoneNumber, newsItems)
          );
        }
      });
      
      const results = await Promise.allSettled(smsPromises);
      const successCount = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
      
      console.log(`Daily news SMS sent to ${successCount} subscribers`);
      return { success: true, sentCount: successCount };
    } catch (error) {
      console.error('Error sending daily news SMS:', error);
      return { success: false, error: error.message };
    }
  }

  // Trigger daily update (would be called by backend service)
  async triggerDailyUpdate() {
    try {
      // Fetch latest news (this would typically be done by backend)
      const response = await fetch('https://newsdata.io/api/1/news?apikey=pub_9aa8966317ff408cac169a74f959ba81&country=in&language=en');
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        // Send email updates
        const emailResult = await this.sendNewsUpdate(data.results);
        console.log('Daily news email update sent:', emailResult);
        
        // Send SMS updates
        const smsResult = await this.sendDailyNewsSMS(data.results);
        console.log('Daily news SMS update sent:', smsResult);
      }
    } catch (error) {
      console.error('Error in daily update:', error);
    }
  }
}

// Create and export a singleton instance
const subscriptionService = new SubscriptionService();
export default subscriptionService;

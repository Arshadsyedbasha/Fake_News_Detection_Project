import axios from 'axios';
import subscriptionService from './subscriptionService';

class NewsUpdateService {
  constructor() {
    this.newsApiKey = 'pub_9aa8966317ff408cac169a74f959ba81';
    this.newsApiUrl = 'https://newsdata.io/api/1/news';
  }

  // Fetch latest news from the API
  async fetchLatestNews() {
    try {
      const response = await axios.get(
        `${this.newsApiUrl}?apikey=${this.newsApiKey}&country=in&language=en&size=10`
      );
      
      if (response.data.results) {
        return response.data.results;
      } else {
        throw new Error('No news results found');
      }
    } catch (error) {
      console.error('Error fetching news:', error);
      throw error;
    }
  }

  // Send news update to all subscribers
  async sendNewsUpdateToSubscribers() {
    try {
      console.log('Starting news update process...');
      
      // Fetch latest news
      const newsArticles = await this.fetchLatestNews();
      console.log(`Fetched ${newsArticles.length} news articles`);
      
      // Send to subscribers
      const result = await subscriptionService.sendNewsUpdate(newsArticles);
      
      console.log('News update result:', result);
      return result;
    } catch (error) {
      console.error('Error in news update process:', error);
      return { success: false, error: error.message };
    }
  }

  // Manual trigger for news updates (can be called from admin panel or button)
  async triggerManualUpdate() {
    try {
      const result = await this.sendNewsUpdateToSubscribers();
      
      if (result.success) {
        return {
          success: true,
          message: `News update sent to ${result.sent} subscribers`,
          details: result
        };
      } else {
        return {
          success: false,
          message: 'Failed to send news update',
          error: result.error
        };
      }
    } catch (error) {
      return {
        success: false,
        message: 'Error triggering news update',
        error: error.message
      };
    }
  }

  // Get subscription statistics
  getSubscriptionStats() {
    return subscriptionService.getStats();
  }

  // Schedule automatic daily updates (for demo purposes)
  scheduleDailyUpdates() {
    // In a real application, this would be handled by a backend cron job
    // For demo purposes, we'll set up a simple interval
    console.log('Scheduling daily news updates...');
    
    // Check every hour if it's time to send daily update
    setInterval(() => {
      const now = new Date();
      const hour = now.getHours();
      
      // Send daily update at 9 AM
      if (hour === 9) {
        this.sendNewsUpdateToSubscribers();
      }
    }, 60 * 60 * 1000); // Check every hour
  }

  // Format news for display in admin panel
  formatNewsForDisplay(articles) {
    return articles.map(article => ({
      title: article.title,
      description: article.description,
      link: article.link,
      image: article.image_url,
      published: article.pubDate,
      source: article.source_id
    }));
  }

  // Get recent news for preview
  async getRecentNewsPreview() {
    try {
      const articles = await this.fetchLatestNews();
      return this.formatNewsForDisplay(articles.slice(0, 5));
    } catch (error) {
      console.error('Error getting news preview:', error);
      return [];
    }
  }
}

// Create and export a singleton instance
const newsUpdateService = new NewsUpdateService();
export default newsUpdateService;


const express = require('express');
const axios = require('axios');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// News API configuration
const NEWS_API_KEY = process.env.NEWS_API_KEY || 'pub_9aa8966317ff408cac169a74f959ba81';
const NEWS_API_URL = 'https://newsdata.io/api/1/news';

// @route   GET /api/news/latest
// @desc    Get latest news articles
// @access  Public
router.get('/latest', optionalAuth, async (req, res) => {
  try {
    const { 
      country = 'in', 
      language = 'en', 
      category = '', 
      page = 1,
      size = 10 
    } = req.query;

    // Build API URL
    let apiUrl = `${NEWS_API_URL}?apikey=${NEWS_API_KEY}&country=${country}&language=${language}&size=${size}&page=${page}`;
    
    if (category) {
      apiUrl += `&category=${category}`;
    }

    // Fetch news from external API
    const response = await axios.get(apiUrl);
    
    if (!response.data.results) {
      return res.status(404).json({
        success: false,
        message: 'No news articles found'
      });
    }

    // Process and format news articles
    const articles = response.data.results.map(article => ({
      id: article.article_id,
      title: article.title,
      description: article.description,
      content: article.content,
      link: article.link,
      imageUrl: article.image_url,
      source: article.source_id,
      publishedAt: article.pubDate,
      category: article.category,
      country: article.country,
      language: article.language,
      sentiment: article.sentiment,
      sentimentStats: article.sentiment_stats
    }));

    res.json({
      success: true,
      data: {
        articles,
        totalResults: response.data.totalResults,
        nextPage: response.data.nextPage,
        page: parseInt(page),
        size: parseInt(size)
      }
    });

  } catch (error) {
    console.error('Get latest news error:', error);
    
    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'News API rate limit exceeded. Please try again later.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to fetch news articles'
    });
  }
});

// @route   GET /api/news/categories
// @desc    Get available news categories
// @access  Public
router.get('/categories', (req, res) => {
  const categories = [
    { id: 'business', name: 'Business', description: 'Business and financial news' },
    { id: 'entertainment', name: 'Entertainment', description: 'Entertainment and celebrity news' },
    { id: 'environment', name: 'Environment', description: 'Environmental news and climate' },
    { id: 'food', name: 'Food', description: 'Food and culinary news' },
    { id: 'health', name: 'Health', description: 'Health and medical news' },
    { id: 'politics', name: 'Politics', description: 'Political news and government' },
    { id: 'science', name: 'Science', description: 'Science and technology news' },
    { id: 'sports', name: 'Sports', description: 'Sports news and updates' },
    { id: 'technology', name: 'Technology', description: 'Technology and innovation news' },
    { id: 'top', name: 'Top Stories', description: 'Top and breaking news' },
    { id: 'tourism', name: 'Tourism', description: 'Travel and tourism news' },
    { id: 'world', name: 'World', description: 'International news' }
  ];

  res.json({
    success: true,
    categories
  });
});

// @route   GET /api/news/countries
// @desc    Get available countries
// @access  Public
router.get('/countries', (req, res) => {
  const countries = [
    { code: 'in', name: 'India' },
    { code: 'us', name: 'United States' },
    { code: 'gb', name: 'United Kingdom' },
    { code: 'ca', name: 'Canada' },
    { code: 'au', name: 'Australia' },
    { code: 'de', name: 'Germany' },
    { code: 'fr', name: 'France' },
    { code: 'it', name: 'Italy' },
    { code: 'es', name: 'Spain' },
    { code: 'jp', name: 'Japan' },
    { code: 'kr', name: 'South Korea' },
    { code: 'cn', name: 'China' },
    { code: 'br', name: 'Brazil' },
    { code: 'mx', name: 'Mexico' },
    { code: 'ru', name: 'Russia' }
  ];

  res.json({
    success: true,
    countries
  });
});

// @route   GET /api/news/search
// @desc    Search news articles
// @access  Public
router.get('/search', optionalAuth, async (req, res) => {
  try {
    const { 
      q, // search query
      country = 'in', 
      language = 'en', 
      category = '',
      page = 1,
      size = 10 
    } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    // Build API URL for search
    let apiUrl = `${NEWS_API_URL}?apikey=${NEWS_API_KEY}&q=${encodeURIComponent(q)}&country=${country}&language=${language}&size=${size}&page=${page}`;
    
    if (category) {
      apiUrl += `&category=${category}`;
    }

    // Fetch search results
    const response = await axios.get(apiUrl);
    
    if (!response.data.results) {
      return res.json({
        success: true,
        data: {
          articles: [],
          totalResults: 0,
          nextPage: null,
          page: parseInt(page),
          size: parseInt(size),
          query: q
        }
      });
    }

    // Process and format search results
    const articles = response.data.results.map(article => ({
      id: article.article_id,
      title: article.title,
      description: article.description,
      content: article.content,
      link: article.link,
      imageUrl: article.image_url,
      source: article.source_id,
      publishedAt: article.pubDate,
      category: article.category,
      country: article.country,
      language: article.language,
      sentiment: article.sentiment,
      sentimentStats: article.sentiment_stats
    }));

    res.json({
      success: true,
      data: {
        articles,
        totalResults: response.data.totalResults,
        nextPage: response.data.nextPage,
        page: parseInt(page),
        size: parseInt(size),
        query: q
      }
    });

  } catch (error) {
    console.error('Search news error:', error);
    
    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'News API rate limit exceeded. Please try again later.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to search news articles'
    });
  }
});

// @route   GET /api/news/trending
// @desc    Get trending news articles
// @access  Public
router.get('/trending', optionalAuth, async (req, res) => {
  try {
    const { 
      country = 'in', 
      language = 'en',
      size = 5 
    } = req.query;

    // Build API URL for trending news
    const apiUrl = `${NEWS_API_URL}?apikey=${NEWS_API_KEY}&country=${country}&language=${language}&size=${size}&sortby=popularity`;

    // Fetch trending news
    const response = await axios.get(apiUrl);
    
    if (!response.data.results) {
      return res.status(404).json({
        success: false,
        message: 'No trending news found'
      });
    }

    // Process and format trending articles
    const articles = response.data.results.map(article => ({
      id: article.article_id,
      title: article.title,
      description: article.description,
      content: article.content,
      link: article.link,
      imageUrl: article.image_url,
      source: article.source_id,
      publishedAt: article.pubDate,
      category: article.category,
      country: article.country,
      language: article.language,
      sentiment: article.sentiment,
      sentimentStats: article.sentiment_stats
    }));

    res.json({
      success: true,
      data: {
        articles,
        totalResults: response.data.totalResults
      }
    });

  } catch (error) {
    console.error('Get trending news error:', error);
    
    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'News API rate limit exceeded. Please try again later.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to fetch trending news'
    });
  }
});

module.exports = router;




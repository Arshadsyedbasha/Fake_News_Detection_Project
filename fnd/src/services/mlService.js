// ML API service for fake news detection
const ML_API_BASE_URL = process.env.REACT_APP_ML_API_URL || 'http://localhost:8000';

class MLService {
  /**
   * Predict if news is fake or real
   * @param {string} text - The news text to analyze
   * @param {boolean} verifySources - Whether to verify against sources
   * @returns {Promise<Object>} Prediction result
   */
  static async predictNews(text, verifySources = false) {
    try {
      const response = await fetch(`${ML_API_BASE_URL}/api/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text.trim(),
          verify_sources: verifySources
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Prediction failed');
      }

      return result.data;
    } catch (error) {
      console.error('ML API Error:', error);
      throw new Error(`Failed to analyze news: ${error.message}`);
    }
  }

  /**
   * Get real-time news with predictions
   * @returns {Promise<Object>} News with predictions
   */
  static async getNewsWithPredictions() {
    try {
      const response = await fetch(`${ML_API_BASE_URL}/api/news`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch news');
      }

      return result.data;
    } catch (error) {
      console.error('ML API Error:', error);
      throw new Error(`Failed to fetch news: ${error.message}`);
    }
  }

  /**
   * Batch predict multiple news items
   * @param {string[]} texts - Array of news texts
   * @returns {Promise<Object>} Batch prediction results
   */
  static async batchPredict(texts) {
    try {
      const response = await fetch(`${ML_API_BASE_URL}/api/batch-predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          texts: texts.map(text => text.trim()).filter(text => text.length > 0)
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Batch prediction failed');
      }

      return result.data;
    } catch (error) {
      console.error('ML API Error:', error);
      throw new Error(`Failed to analyze news: ${error.message}`);
    }
  }

  /**
   * Check if ML service is healthy
   * @returns {Promise<Object>} Health status
   */
  static async healthCheck() {
    try {
      const response = await fetch(`${ML_API_BASE_URL}/api/health`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('ML API Health Check Error:', error);
      return {
        flask_app: 'unhealthy',
        ml_service: { status: 'unhealthy', error: error.message },
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Format prediction result for display
   * @param {Object} result - Raw prediction result
   * @returns {Object} Formatted result
   */
  static formatPredictionResult(result) {
    const isFake = result.prediction === 'Fake';
    const confidence = result.confidence || 0;
    
    return {
      ...result,
      isFake,
      isReal: !isFake,
      confidencePercentage: Math.round(confidence),
      confidenceLevel: confidence >= 80 ? 'high' : confidence >= 60 ? 'medium' : 'low',
      statusColor: isFake ? '#dc3545' : '#28a745',
      statusIcon: isFake ? '⚠️' : '✅',
      statusText: isFake ? 'Potentially Fake' : 'Likely Real',
      verificationStatus: result.verification_status || 'Unknown',
      method: result.method || 'ML Analysis',
      similarNews: result.similar_news || [],
      exactMatch: result.exact_match || null,
      wikipediaInfo: result.wikipedia_info || []
    };
  }

  /**
   * Validate text input
   * @param {string} text - Text to validate
   * @returns {Object} Validation result
   */
  static validateText(text) {
    const trimmedText = text.trim();
    
    if (!trimmedText) {
      return {
        valid: false,
        error: 'Please enter some text to analyze'
      };
    }
    
    if (trimmedText.length < 5) {
      return {
        valid: false,
        error: 'Text must be at least 5 characters long'
      };
    }
    
    if (trimmedText.length > 2000) {
      return {
        valid: false,
        error: 'Text must be less than 2000 characters'
      };
    }
    
    return {
      valid: true,
      error: null
    };
  }
}

export default MLService;

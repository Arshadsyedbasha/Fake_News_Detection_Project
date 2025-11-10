import React, { useState } from 'react';
import MLService from '../services/mlService';
import './FactCheck.css';

const FactCheck = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verifySources, setVerifySources] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate input
    const validation = MLService.validateText(text);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const prediction = await MLService.predictNews(text, verifySources);
      const formattedResult = MLService.formatPredictionResult(prediction);
      setResult(formattedResult);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setText('');
    setResult(null);
    setError('');
  };

  const handleExample = (exampleText) => {
    setText(exampleText);
    setResult(null);
    setError('');
  };

  const examples = [
    "The Supreme Court on Friday said that no one can blame the pilot-in-command of the Air India Boeing Dreamliner that crashed moments after taking off in Ahmedabad and killing 260 people.",
    "October 8: Modi Opens Navi Mumbai Airport",
    "Amit Shah, India’s Home Minister, officially switched his email address to one on Zoho Mail (an Indian-based email platform). He announced his new address as amitshah.bjp@zohomail.in. ",
    "India has blocked X accounts of TRT World (Turkey) and Global Times (China), citing concerns over misinformation",
    "India's historic Women's World Cup cricket victory in 2025 is revolutionizing sports marketing, with brands now aggressively seeking female athletes as endorsers. ",
    "Filmmaker Lokesh Kanagaraj lauded Kabaddi star Karthika for her Asian Youth Championship gold, personally congratulating her and offering financial support. Directors Mari Selvaraj and Pa. Ranjith also celebrated her victory with gifts.",
    "COVID vaccine causes autism in children",
    "Moon landing was completely fake and staged",
    "Climate change is a hoax created by scientists"
  ];

  return (
    <div className="fact-check-container">
      <div className="fact-check-header">
        <h1>🔍 Fact Check News</h1>
        <p>Analyze news articles to detect fake news using AI</p>
      </div>

      <div className="fact-check-content">
        {/* Input Form */}
        <div className="input-section">
          <form onSubmit={handleSubmit} className="fact-check-form">
            <div className="form-group">
              <label htmlFor="news-text">News Text to Analyze:</label>
              <textarea
                id="news-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your news article or headline here..."
                rows={6}
                className="news-textarea"
                disabled={loading}
              />
              <div className="char-count">
                {text.length}/2000 characters
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={verifySources}
                  onChange={(e) => setVerifySources(e.target.checked)}
                  disabled={loading}
                />
                <span className="checkmark"></span>
                Verify against credible sources (slower but more accurate)
              </label>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="analyze-btn"
                disabled={loading || !text.trim()}
              >
                {loading ? '🔄 Analyzing...' : '🔍 Analyze News'}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="clear-btn"
                disabled={loading}
              >
                🗑️ Clear
              </button>
            </div>
          </form>
        </div>

        {/* Examples Section */}
        <div className="examples-section">
          <h3>Try these examples:</h3>
          <div className="examples-grid">
            {examples.map((example, index) => (
              <button
                key={index}
                onClick={() => handleExample(example)}
                className="example-btn"
                disabled={loading}
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="error-message">
            <h3>❌ Error</h3>
            <p>{error}</p>
          </div>
        )}

        {/* Results Display */}
        {result && (
          <div className="results-section">
            <div className="result-header">
              <h2>Analysis Results</h2>
              <div className={`status-badge ${result.isFake ? 'fake' : 'real'}`}>
                <span className="status-icon">{result.statusIcon}</span>
                <span className="status-text">{result.statusText}</span>
              </div>
            </div>

            <div className="result-details">
              <div className="detail-row">
                <span className="detail-label">Confidence:</span>
                <span className={`confidence ${result.confidenceLevel}`}>
                  {result.confidencePercentage}%
                </span>
              </div>
              
              <div className="detail-row">
                <span className="detail-label">Method:</span>
                <span className="method">{result.method}</span>
              </div>
              
              <div className="detail-row">
                <span className="detail-label">Verification:</span>
                <span className="verification">{result.verificationStatus}</span>
              </div>
            </div>

            {/* Original Text */}
            <div className="text-section">
              <h3>Original Text:</h3>
              <div className="text-content">{result.text}</div>
            </div>

            {/* Cleaned Text */}
            {result.cleaned_text && result.cleaned_text !== result.text && (
              <div className="text-section">
                <h3>Cleaned Text:</h3>
                <div className="text-content">{result.cleaned_text}</div>
              </div>
            )}

            {/* Exact Match */}
            {result.exactMatch && (
              <div className="match-section">
                <h3>🎯 Exact Article Found</h3>
                <div className="match-card">
                  <div className="match-text">{result.exactMatch.text}</div>
                  <div className="match-details">
                    <span className="match-source">Source: {result.exactMatch.source}</span>
                    <span className="match-similarity">
                      Similarity: {(result.exactMatch.similarity * 100).toFixed(1)}%
                    </span>
                  </div>
                  {result.exactMatch.url && (
                    <a
                      href={result.exactMatch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="match-link"
                    >
                      Read Original Article →
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Similar News */}
            {result.similarNews && result.similarNews.length > 0 && (
              <div className="similar-section">
                <h3>🔍 Similar News Found</h3>
                <div className="similar-news-list">
                  {result.similarNews.map((news, index) => (
                    <div key={index} className="similar-news-item">
                      <div className="similar-text">{news.text}</div>
                      <div className="similar-details">
                        <span className="similar-source">Source: {news.source}</span>
                        <span className="similar-similarity">
                          Similarity: {(news.similarity * 100).toFixed(1)}%
                        </span>
                      </div>
                      {news.url && (
                        <a
                          href={news.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="similar-link"
                        >
                          Read More →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Wikipedia Info */}
            {result.wikipediaInfo && result.wikipediaInfo.length > 0 && (
              <div className="wikipedia-section">
                <h3>📚 Wikipedia Verification</h3>
                <div className="wikipedia-list">
                  {result.wikipediaInfo.map((info, index) => (
                    <div key={index} className="wikipedia-item">
                      <h4>{info.title}</h4>
                      <p>{info.summary}</p>
                      <a
                        href={info.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="wikipedia-link"
                      >
                        Read on Wikipedia →
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FactCheck;

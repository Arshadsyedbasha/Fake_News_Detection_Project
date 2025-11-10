import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './NewsFeed.css';

const NewsFeed = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await axios.get(
          `https://newsdata.io/api/1/news?apikey=pub_9aa8966317ff408cac169a74f959ba81&country=in&language=en`
        );
        if (response.data.results) {
          setArticles(response.data.results);
        } else {
          setError('No news found.');
        }
      } catch (err) {
        setError('Failed to fetch news.');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  return (
    <div className="newsfeed">
      {/* Section Title */}
      <h2 className="newsfeed-title">🗞️ Trending News (India)</h2>

      {/* Loading / Error */}
      {loading && <div className="status-msg">Loading news...</div>}
      {error && <div className="status-msg error">{error}</div>}

      {/* News Cards */}
      <div className="news-cards">
        {articles.map((article, index) => (
          <div className="news-card" key={index}>
            <div className="news-image-container">
              <img
                src={article.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}
                alt={article.title || 'News article'}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/300x200?text=Image+Not+Available';
                }}
              />
            </div>
            <div className="news-content">
              <h3>{article.title}</h3>
              <p>{article.description}</p>
              <div className="news-meta">
                {article.source_id && <span className="source">Source: {article.source_id}</span>}
                {article.pubDate && <span className="date">{new Date(article.pubDate).toLocaleDateString()}</span>}
              </div>
              <a href={article.link} target="_blank" rel="noopener noreferrer" className="read-more">
                Read More →
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NewsFeed;

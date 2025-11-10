
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './HomePage.css';

const HomePage = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await axios.get(
          `https://newsapi.org/v2/top-headlines?country=in&apiKey=YOUR_API_KEY_HERE`
        );
        setArticles(response.data.articles);
      } catch (err) {
        setError('Failed to fetch news articles.');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  return (
    <div className="homepage">
      <h1 className="homepage-title">📰 Trending News (India)</h1>

      {loading && <p>Loading news...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div className="news-container">
        {articles.map((article, index) => (
          <div className="news-card" key={index}>
            <img src={article.urlToImage} alt="news" />
            <h3>{article.title}</h3>
            <p>{article.description}</p>
            <a href={article.url} target="_blank" rel="noopener noreferrer">
              Read full article →
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HomePage;

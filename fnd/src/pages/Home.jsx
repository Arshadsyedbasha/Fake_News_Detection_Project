import React from "react";
// import SearchBar from "../tools/Searchbar";
import NewsFeed from "../components/NewsFeed";
import Footer from "../components/Footer";
import "./HomePage.css";
import { Link } from "react-router-dom";


const HomePage = () => {
  return (
    <div className="home-page">
      
      {/* Welcome Section */}
      <div className="welcome-section">
        <div className="welcome-content">
          <h1>Welcome to FND - Fake News Detection</h1>
          <p>Stay informed with verified news and fact-checking alerts</p>
          <div className="welcome-features">
            <Link to="/fact-check" className="feature" style={{ textDecoration: "none", color: "inherit" }}>
            <span className="feature-icon">🔍</span>
            <span>Fact-Checking</span>
            </Link>
            <div className="feature">
              <span className="feature-icon">📰</span>
              <span>Verified News</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🛡️</span>
              <span>Fake News Alerts</span>
            </div>
          </div>
        </div>
      </div>

      {/* News Section */}
      <NewsFeed />
    </div>
  );
};

export default HomePage;

import React, { useState, useEffect } from 'react';
import './AdminPanel.css';
import { FaUsers, FaEnvelope, FaNewspaper, FaPlay, FaChartBar, FaFlask, FaPhone, FaSms } from 'react-icons/fa';
import subscriptionService from '../services/subscriptionService';
import newsUpdateService from '../services/newsUpdateService';
import EmailTest from './EmailTest';

const AdminPanel = () => {
  const [stats, setStats] = useState({ total: 0, active: 0, emailsSentToday: 0, smsSentToday: 0 });
  const [subscribers, setSubscribers] = useState([]);
  const [recentNews, setRecentNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showEmailTest, setShowEmailTest] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load subscription stats
      const subscriptionStats = await subscriptionService.getStats();
      if (subscriptionStats && subscriptionStats.unauthorized) {
        setMessage('❌ Admin access required. Please sign in with an admin account.');
        setStats({ total: 0, active: 0, emailsSentToday: 0 });
        setSubscribers([]);
        return;
      }

      // subscriptionStats may contain { totalSubscribers, totalActive, emailsSentToday }
      setStats({
        total: subscriptionStats.totalSubscribers || subscriptionStats.total || 0,
        active: subscriptionStats.totalActive || subscriptionStats.active || 0,
        emailsSentToday: subscriptionStats.emailsSentToday || subscriptionStats.emailsSentToday || 0,
        smsSentToday: subscriptionStats.smsSentToday || 0
      });

      // Load subscribers
      const allSubscribers = await subscriptionService.getSubscribers();
      if (allSubscribers && allSubscribers.unauthorized) {
        setMessage('❌ Admin access required. Please sign in with an admin account.');
        setSubscribers([]);
        return;
      }
      setSubscribers(allSubscribers || []);

      // Load recent news preview
      const news = await newsUpdateService.getRecentNewsPreview();
      setRecentNews(news);
    } catch (error) {
      console.error('Error loading admin data:', error);
    }
  };

  const handleSendNewsUpdate = async () => {
    setLoading(true);
    setMessage('');

    try {
      const result = await newsUpdateService.triggerManualUpdate();
      
      if (result.success) {
        setMessage(`✅ ${result.message}`);
        // Reload stats to update email count
        loadData();
      } else {
        setMessage(`❌ ${result.message}`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSendSMSUpdate = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/sms/send-daily-news', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('fnd_token')}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();
      
      if (result.success) {
        setMessage(`✅ SMS sent to ${result.sentCount} subscribers`);
        // Reload stats to update SMS count
        loadData();
      } else {
        setMessage(`❌ ${result.message}`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSubscriber = (email) => {
    if (window.confirm(`Are you sure you want to remove ${email} from the subscription list?`)) {
      const success = subscriptionService.removeSubscriber(email);
      if (success) {
        setMessage(`✅ Removed ${email} from subscriptions`);
        loadData();
      } else {
        setMessage(`❌ Failed to remove ${email}`);
      }
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-container">
        <h1>FND Admin Panel</h1>
        
        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>Total Subscribers</h3>
              <p className="stat-number">{stats.total}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FaEnvelope />
            </div>
            <div className="stat-content">
              <h3>Active Subscribers</h3>
              <p className="stat-number">{stats.active}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FaChartBar />
            </div>
            <div className="stat-content">
              <h3>Emails Sent Today</h3>
              <p className="stat-number">{stats.emailsSentToday}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FaSms />
            </div>
            <div className="stat-content">
              <h3>SMS Sent Today</h3>
              <p className="stat-number">{stats.smsSentToday}</p>
            </div>
          </div>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        {/* Action Buttons */}
        <div className="action-section">
          <h2>News Management</h2>
          <div className="action-buttons">
            <button 
              onClick={handleSendNewsUpdate}
              disabled={loading}
              className="btn btn-primary"
            >
              <FaEnvelope /> {loading ? 'Sending...' : 'Send Email Update'}
            </button>
            <button 
              onClick={handleSendSMSUpdate}
              disabled={loading}
              className="btn btn-primary"
            >
              <FaSms /> {loading ? 'Sending...' : 'Send SMS Update'}
            </button>
            <button 
              onClick={loadData}
              className="btn btn-secondary"
            >
              <FaChartBar /> Refresh Data
            </button>
            <button 
              onClick={() => setShowEmailTest(!showEmailTest)}
              className="btn btn-info"
            >
              <FaFlask /> {showEmailTest ? 'Hide' : 'Show'} Email Test
            </button>
          </div>
        </div>

        {/* Email Test Section */}
        {showEmailTest && (
          <div className="email-test-section">
            <EmailTest />
          </div>
        )}

        {/* Recent News Preview */}
        <div className="news-preview-section">
          <h2>Recent News Preview</h2>
          <div className="news-preview">
            {recentNews.map((article, index) => (
              <div key={index} className="news-item">
                <h4>{article.title}</h4>
                <p>{article.description}</p>
                <small>Source: {article.source}</small>
              </div>
            ))}
          </div>
        </div>

        {/* Subscribers List */}
        <div className="subscribers-section">
          <h2>Subscribers ({subscribers.length})</h2>
          <div className="subscribers-list">
            {subscribers.length === 0 ? (
              <p>No subscribers yet.</p>
            ) : (
              subscribers.map((subscriber, index) => (
                <div key={index} className="subscriber-item">
                  <div className="subscriber-info">
                    <div className="subscriber-details">
                      <span className="email">
                        <FaEnvelope /> {subscriber.email}
                      </span>
                      {subscriber.phoneNumber && (
                        <span className="phone">
                          <FaPhone /> {subscriber.phoneNumber}
                        </span>
                      )}
                    </div>
                    <div className="subscriber-meta">
                      <span className="date">
                        Joined: {new Date(subscriber.subscribedAt).toLocaleDateString()}
                      </span>
                      <span className={`status ${subscriber.isActive ? 'active' : 'inactive'}`}>
                        {subscriber.isActive ? 'Active' : 'Inactive'}
                      </span>
                      {subscriber.smsCount > 0 && (
                        <span className="sms-count">
                          <FaSms /> {subscriber.smsCount} SMS sent
                        </span>
                      )}
                    </div>
                  </div>
                  <button 
                    onClick={() => handleRemoveSubscriber(subscriber.email)}
                    className="btn btn-danger btn-sm"
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;

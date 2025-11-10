import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Membership.css';
import { FaCheck, FaEnvelope, FaNewspaper, FaShieldAlt, FaBell, FaPhone } from 'react-icons/fa';
import subscriptionService from '../services/subscriptionService';

const Membership = () => {
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubscription = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Call backend to add subscriber with phone number
      const result = await subscriptionService.addSubscriber(email, 'daily', [], phoneNumber);

      if (result && result.success) {
        // Send welcome email via client-side EmailJS as a fallback/notification
        await subscriptionService.sendWelcomeEmail(email).catch(() => {});
        
        // Send welcome SMS if phone number provided
        if (phoneNumber) {
          await subscriptionService.sendWelcomeSMS(phoneNumber).catch(() => {});
        }
        
        setIsSubscribed(true);
        setEmail('');
        setPhoneNumber('');
      } else {
        // Use backend-provided message when available
        setError(result && result.message ? result.message : 'Failed to add subscription. Please try again.');
      }
    } catch (err) {
      console.error('Subscription failed:', err);
      setError('Failed to subscribe. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isSubscribed) {
    return (
      <div className="membership-page">
        <div className="membership-container">
          <div className="success-message">
            <div className="success-icon">
              <FaCheck />
            </div>
            <h2>Welcome to FND Membership!</h2>
            <p>✅ <strong>Confirmation email sent!</strong> Check your inbox for the welcome message.</p>
            <p>📱 <strong>SMS notifications enabled!</strong> You'll also receive daily news updates via SMS.</p>
            <p>You've successfully subscribed to our newsletter. You'll receive regular updates about:</p>
            <ul className="benefits-list">
              <li><FaNewspaper /> Latest news and fact-checks</li>
              <li><FaShieldAlt /> Fake news alerts and warnings</li>
              <li><FaBell /> Daily digest of trending stories</li>
              <li><FaPhone /> SMS notifications for breaking news</li>
            </ul>
            <div className="success-actions">
              <Link to="/" className="btn btn-primary">Back to Home</Link>
              <button 
                onClick={() => setIsSubscribed(false)}
                className="btn btn-secondary"
              >
                Subscribe Another Email
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="membership-page">
      <div className="membership-container">
        <div className="membership-header">
          <h1>Join FND Membership</h1>
          <p>Stay informed with verified news and fact-checking alerts</p>
        </div>

        <div className="membership-content">
          <div className="benefits-section">
            <h2>What You'll Get</h2>
            <div className="benefits-grid">
              <div className="benefit-card">
                <div className="benefit-icon">
                  <FaNewspaper />
                </div>
                <h3>Daily News Updates</h3>
                <p>Receive the latest verified news stories and fact-checks directly in your inbox</p>
              </div>
              
              <div className="benefit-card">
                <div className="benefit-icon">
                  <FaShieldAlt />
                </div>
                <h3>Fake News Alerts</h3>
                <p>Get immediate notifications when we debunk viral fake news stories</p>
              </div>
              
              <div className="benefit-card">
                <div className="benefit-icon">
                  <FaBell />
                </div>
                <h3>Daily News Updates</h3>
                <p>Receive daily emails with the latest verified news stories at 9 AM every morning</p>
              </div>
              
              <div className="benefit-card">
                <div className="benefit-icon">
                  <FaPhone />
                </div>
                <h3>SMS Notifications</h3>
                <p>Get instant SMS alerts for breaking news and important fact-checks on your mobile phone</p>
              </div>
            </div>
          </div>

          <div className="subscription-section">
            <div className="subscription-card">
              <h2>Subscribe Now</h2>
              <p>Enter your email address to start receiving our newsletter</p>
              
              <form onSubmit={handleSubscription} className="subscription-form">
                <div className="input-group">
                  <FaEnvelope className="input-icon" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className="email-input"
                  />
                </div>
                
                <div className="input-group">
                  <FaPhone className="input-icon" />
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Enter your phone number (e.g., +1234567890)"
                    required
                    className="phone-input"
                    pattern="[\+]?[1-9][\d]{0,15}"
                    title="Please enter a valid phone number (e.g., +1234567890)"
                  />
                </div>
                
                {error && <div className="error-message">{error}</div>}
                
                <button 
                  type="submit" 
                  disabled={loading}
                  className="subscribe-btn"
                >
                  {loading ? 'Subscribing...' : 'Subscribe to Newsletter & SMS'}
                </button>
              </form>
              
              <div className="privacy-note">
                <p>We respect your privacy. Unsubscribe at any time.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="membership-footer">
          <Link to="/" className="back-link">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
};

export default Membership;

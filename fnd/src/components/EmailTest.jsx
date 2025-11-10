import React, { useState } from 'react';
import subscriptionService from '../services/subscriptionService';
import newsUpdateService from '../services/newsUpdateService';
import emailService from '../services/emailService';
import './EmailTest.css';

const EmailTest = () => {
  const [testEmail, setTestEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const testWelcomeEmail = async () => {
    if (!testEmail) {
      setMessage('Please enter an email address');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const result = await emailService.sendWelcomeEmail(testEmail);
      if (result.success) {
        setMessage('✅ Welcome email sent successfully! Check your inbox.');
      } else {
        setMessage(`❌ Failed to send welcome email: ${result.error}`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testNewsUpdate = async () => {
    setLoading(true);
    setMessage('');

    try {
      const result = await newsUpdateService.triggerManualUpdate();
      if (result.success) {
        setMessage(`✅ News update sent to ${result.details.sent} subscribers!`);
      } else {
        setMessage(`❌ Failed to send news update: ${result.message}`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const addTestSubscriber = () => {
    if (!testEmail) {
      setMessage('Please enter an email address');
      return;
    }

    const success = subscriptionService.addSubscriber(testEmail);
    if (success) {
      setMessage(`✅ Added ${testEmail} as a test subscriber`);
    } else {
      setMessage('❌ Failed to add test subscriber');
    }
  };

  const testDirectEmail = async () => {
    if (!testEmail) {
      setMessage('Please enter an email address');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const result = await emailService.testEmail(testEmail);
      if (result.success) {
        setMessage('✅ Test email sent successfully! Check your inbox.');
      } else {
        setMessage(`❌ Failed to send test email: ${result.error}`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="email-test">
      <div className="email-test-container">
        <h2>Email Testing Panel</h2>
        <p>Use this panel to test email functionality</p>

        <div className="test-section">
          <div className="input-group">
            <label>Test Email Address:</label>
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="Enter email to test"
              className="email-input"
            />
          </div>

          <div className="test-buttons">
            <button 
              onClick={addTestSubscriber}
              className="btn btn-secondary"
            >
              Add Test Subscriber
            </button>
            
            <button 
              onClick={testWelcomeEmail}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Sending...' : 'Test Welcome Email'}
            </button>
            
            <button 
              onClick={testNewsUpdate}
              disabled={loading}
              className="btn btn-success"
            >
              {loading ? 'Sending...' : 'Test News Update'}
            </button>
            
            <button 
              onClick={testDirectEmail}
              disabled={loading}
              className="btn btn-warning"
            >
              {loading ? 'Sending...' : 'Test Direct Email'}
            </button>
          </div>

          {message && (
            <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}
        </div>

        <div className="instructions">
          <h3>Testing Instructions:</h3>
          <ol>
            <li>Enter a valid email address above</li>
            <li>Click "Add Test Subscriber" to add the email to your subscriber list</li>
            <li>Click "Test Welcome Email" to send a welcome email to that address</li>
            <li>Click "Test Direct Email" to send a simple test email</li>
            <li>Click "Test News Update" to send a news update to all subscribers</li>
            <li>Check the email inbox for the test emails</li>
          </ol>
        </div>

        <div className="email-info">
          <h3>Email Configuration:</h3>
          <ul>
            <li><strong>Service ID:</strong> {emailService.getConfig().serviceId}</li>
            <li><strong>Template ID:</strong> {emailService.getConfig().templateId}</li>
            <li><strong>Public Key:</strong> {emailService.getConfig().publicKey}</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EmailTest;

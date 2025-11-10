import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaBell, FaCog, FaSignOutAlt, FaNewspaper, FaShieldAlt } from 'react-icons/fa';
import authService from '../services/authService';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    setUser(currentUser);
    setLoading(false);
  }, [navigate]);

  const handleSignOut = () => {
    authService.signOut();
  };

  const handleUpdateProfile = async (profileData) => {
    try {
      const result = await authService.updateProfile(profileData);
      if (result.success) {
        setUser(result.user);
        alert('Profile updated successfully!');
      } else {
        alert(`Failed to update profile: ${result.message}`);
      }
    } catch (error) {
      alert('Error updating profile');
    }
  };

  const handleUpdatePreferences = async (preferences) => {
    try {
      const result = await authService.updatePreferences(preferences);
      if (result.success) {
        setUser(result.user);
        alert('Preferences updated successfully!');
      } else {
        alert(`Failed to update preferences: ${result.message}`);
      }
    } catch (error) {
      alert('Error updating preferences');
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Welcome back, {user.firstName}!</h1>
          <p>Manage your FND account and preferences</p>
        </div>

        <div className="dashboard-content">
          <div className="dashboard-sidebar">
            <div className="sidebar-menu">
              <button 
                className={`menu-item ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <FaUser className="menu-icon" />
                Profile
              </button>
              <button 
                className={`menu-item ${activeTab === 'subscriptions' ? 'active' : ''}`}
                onClick={() => setActiveTab('subscriptions')}
              >
                <FaEnvelope className="menu-icon" />
                Subscriptions
              </button>
              <button 
                className={`menu-item ${activeTab === 'notifications' ? 'active' : ''}`}
                onClick={() => setActiveTab('notifications')}
              >
                <FaBell className="menu-icon" />
                Notifications
              </button>
              <button 
                className={`menu-item ${activeTab === 'preferences' ? 'active' : ''}`}
                onClick={() => setActiveTab('preferences')}
              >
                <FaCog className="menu-icon" />
                Preferences
              </button>
            </div>
            
            <div className="sidebar-footer">
              <button className="signout-btn" onClick={handleSignOut}>
                <FaSignOutAlt className="menu-icon" />
                Sign Out
              </button>
            </div>
          </div>

          <div className="dashboard-main">
            {activeTab === 'profile' && (
              <ProfileTab user={user} onUpdate={handleUpdateProfile} />
            )}
            {activeTab === 'subscriptions' && (
              <SubscriptionsTab user={user} />
            )}
            {activeTab === 'notifications' && (
              <NotificationsTab user={user} onUpdate={handleUpdatePreferences} />
            )}
            {activeTab === 'preferences' && (
              <PreferencesTab user={user} onUpdate={handleUpdatePreferences} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Profile Tab Component
const ProfileTab = ({ user, onUpdate }) => {
  const [formData, setFormData] = useState({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    bio: user.profile?.bio || '',
    location: user.profile?.location || '',
    website: user.profile?.website || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(formData);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="tab-content">
      <h2>Profile Information</h2>
      <form onSubmit={handleSubmit} className="profile-form">
        <div className="form-row">
          <div className="form-group">
            <label>First Name</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Last Name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={user.email}
            disabled
            className="disabled-input"
          />
          <small>Email cannot be changed</small>
        </div>

        <div className="form-group">
          <label>Bio</label>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            rows="4"
            placeholder="Tell us about yourself..."
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="City, Country"
            />
          </div>
          <div className="form-group">
            <label>Website</label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://yourwebsite.com"
            />
          </div>
        </div>

        <button type="submit" className="update-btn">
          Update Profile
        </button>
      </form>
    </div>
  );
};

// Subscriptions Tab Component
const SubscriptionsTab = ({ user }) => {
  return (
    <div className="tab-content">
      <h2>Newsletter Subscriptions</h2>
      <div className="subscription-info">
        <div className="info-card">
          <FaNewspaper className="card-icon" />
          <div className="card-content">
            <h3>Daily News Updates</h3>
            <p>Receive the latest verified news stories</p>
            <span className={`status ${user.subscription?.isActive ? 'active' : 'inactive'}`}>
              {user.subscription?.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        <div className="info-card">
          <FaShieldAlt className="card-icon" />
          <div className="card-content">
            <h3>Fake News Alerts</h3>
            <p>Get immediate notifications about fake news</p>
            <span className={`status ${user.preferences?.fakeNewsAlerts ? 'active' : 'inactive'}`}>
              {user.preferences?.fakeNewsAlerts ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>

      <div className="subscription-details">
        <h3>Subscription Details</h3>
        <div className="details-grid">
          <div className="detail-item">
            <label>Email Frequency:</label>
            <span>{user.subscription?.emailFrequency || 'Daily'}</span>
          </div>
          <div className="detail-item">
            <label>Subscribed Since:</label>
            <span>{user.subscription?.subscribedAt ? new Date(user.subscription.subscribedAt).toLocaleDateString() : 'Not subscribed'}</span>
          </div>
          <div className="detail-item">
            <label>Last Email Sent:</label>
            <span>{user.subscription?.lastEmailSent ? new Date(user.subscription.lastEmailSent).toLocaleDateString() : 'Never'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Notifications Tab Component
const NotificationsTab = ({ user, onUpdate }) => {
  const [preferences, setPreferences] = useState({
    emailNotifications: user.preferences?.emailNotifications ?? true,
    dailyNewsDigest: user.preferences?.dailyNewsDigest ?? true,
    fakeNewsAlerts: user.preferences?.fakeNewsAlerts ?? true
  });

  const handleChange = (e) => {
    const { name, checked } = e.target;
    setPreferences({
      ...preferences,
      [name]: checked
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(preferences);
  };

  return (
    <div className="tab-content">
      <h2>Notification Preferences</h2>
      <form onSubmit={handleSubmit} className="notifications-form">
        <div className="notification-item">
          <div className="notification-info">
            <h3>Email Notifications</h3>
            <p>Receive general email notifications from FND</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              name="emailNotifications"
              checked={preferences.emailNotifications}
              onChange={handleChange}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="notification-item">
          <div className="notification-info">
            <h3>Daily News Digest</h3>
            <p>Receive daily summaries of verified news stories</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              name="dailyNewsDigest"
              checked={preferences.dailyNewsDigest}
              onChange={handleChange}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="notification-item">
          <div className="notification-info">
            <h3>Fake News Alerts</h3>
            <p>Get immediate alerts when we debunk fake news</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              name="fakeNewsAlerts"
              checked={preferences.fakeNewsAlerts}
              onChange={handleChange}
            />
            <span className="slider"></span>
          </label>
        </div>

        <button type="submit" className="update-btn">
          Save Preferences
        </button>
      </form>
    </div>
  );
};

// Preferences Tab Component
const PreferencesTab = ({ user, onUpdate }) => {
  const [preferences, setPreferences] = useState({
    language: user.preferences?.language || 'en',
    timezone: user.preferences?.timezone || 'UTC'
  });

  const handleChange = (e) => {
    setPreferences({
      ...preferences,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(preferences);
  };

  return (
    <div className="tab-content">
      <h2>Account Preferences</h2>
      <form onSubmit={handleSubmit} className="preferences-form">
        <div className="form-group">
          <label>Language</label>
          <select name="language" value={preferences.language} onChange={handleChange}>
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="it">Italian</option>
            <option value="pt">Portuguese</option>
            <option value="ru">Russian</option>
            <option value="zh">Chinese</option>
            <option value="ja">Japanese</option>
            <option value="ko">Korean</option>
          </select>
        </div>

        <div className="form-group">
          <label>Timezone</label>
          <select name="timezone" value={preferences.timezone} onChange={handleChange}>
            <option value="UTC">UTC</option>
            <option value="America/New_York">Eastern Time</option>
            <option value="America/Chicago">Central Time</option>
            <option value="America/Denver">Mountain Time</option>
            <option value="America/Los_Angeles">Pacific Time</option>
            <option value="Europe/London">London</option>
            <option value="Europe/Paris">Paris</option>
            <option value="Asia/Tokyo">Tokyo</option>
            <option value="Asia/Shanghai">Shanghai</option>
            <option value="Asia/Kolkata">India</option>
          </select>
        </div>

        <button type="submit" className="update-btn">
          Save Preferences
        </button>
      </form>
    </div>
  );
};

export default Dashboard;




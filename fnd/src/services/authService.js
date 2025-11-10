import axios from 'axios';

class AuthService {
  constructor() {
    // Backend API base URL - you can change this to your actual backend URL
    // It's best practice to use an environment variable for the API URL
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
    this.token = localStorage.getItem('fnd_token');
    
    // Set up axios defaults
    this.setupAxios();
  }

  setupAxios() {
    // Set base URL
    axios.defaults.baseURL = this.baseURL;
    
    // Add auth token to requests if available
    if (this.token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
    }
  }

  // Update token in axios headers
  setToken(token) {
    this.token = token;
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }

  // Sign up new user
  async signUp(userData) {
    try {
      const response = await axios.post('/auth/signup', {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        password: userData.password
      });

      return {
        success: true,
        message: 'Account created successfully',
        user: response.data.user
      };
    } catch (error) {
      console.error('SignUp error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create account'
      };
    }
  }

  // Sign in user
  async signIn(credentials) {
    try {
      const response = await axios.post('/auth/signin', {
        email: credentials.email,
        password: credentials.password
      });

      const { user, token } = response.data;
      
      // Store token and update axios headers
      this.setToken(token);
      localStorage.setItem('fnd_token', token);
      localStorage.setItem('fnd_user', JSON.stringify(user));

      return {
        success: true,
        message: 'Signed in successfully',
        user,
        token
      };
    } catch (error) {
      console.error('SignIn error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Invalid email or password'
      };
    }
  }

  // Admin sign in
  async adminSignIn(credentials) {
    // Note: The /auth/admin/signin endpoint needs to be implemented on the backend.
    try {
      const response = await axios.post('/auth/admin/signin', {
        email: credentials.email,
        password: credentials.password
      });

      const { user, token } = response.data;

      // Store token and update axios headers
      this.setToken(token);
      localStorage.setItem('fnd_token', token);
      localStorage.setItem('fnd_user', JSON.stringify(user));

      return {
        success: true,
        message: 'Admin signed in successfully',
        user,
        token
      };
    } catch (error) {
      console.error('Admin SignIn error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Invalid admin credentials'
      };
    }
  }

  // Sign out user
  signOut() {
    // Clear local storage
    localStorage.removeItem('fnd_token');
    localStorage.removeItem('fnd_user');
    
    // Clear axios headers
    this.setToken(null);
    
    // Redirect to home page
    // Using window.location.replace to ensure the auth context reloads clean
    window.location.replace('/'); 
  }

  // Get current user
  getCurrentUser() {
    try {
      const user = localStorage.getItem('fnd_user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      // If parsing fails (corrupted data), clear it out
      console.error('Error getting current user:', error);
      localStorage.removeItem('fnd_user');
      return null;
    }
  }

  // Check if current user has admin role
  isAdmin() {
    const user = this.getCurrentUser();
    // Use optional chaining for safety
    return !!(user?.role === 'admin'); 
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('fnd_token');
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Refresh token
  async refreshToken() {
    try {
      const response = await axios.post('/auth/refresh');
      const { token } = response.data;
      
      this.setToken(token);
      localStorage.setItem('fnd_token', token);
      
      return { success: true, token };
    } catch (error) {
      console.error('Token refresh error:', error);
      this.signOut();
      return { success: false };
    }
  }

  // Update user profile
  async updateProfile(userData) {
    try {
      const response = await axios.put('/auth/profile', userData);
      
      // Update local storage
      const updatedUser = response.data.user;
      localStorage.setItem('fnd_user', JSON.stringify(updatedUser));
      
      return {
        success: true,
        message: 'Profile updated successfully',
        user: updatedUser
      };
    } catch (error) {
      console.error('Update profile error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile'
      };
    }
  }

  // Change password
  async changePassword(passwordData) {
    try {
      await axios.put('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      return {
        success: true,
        message: 'Password changed successfully'
      };
    } catch (error) {
      console.error('Change password error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to change password'
      };
    }
  }

  // Forgot password
  async forgotPassword(email) {
    try {
      await axios.post('/auth/forgot-password', { email });
      
      return {
        success: true,
        message: 'Password reset email sent'
      };
    } catch (error) {
      console.error('Forgot password error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to send reset email'
      };
    }
  }

  // Reset password
  async resetPassword(token, newPassword) {
    try {
      await axios.post('/auth/reset-password', {
        token,
        password: newPassword
      });

      return {
        success: true,
        message: 'Password reset successfully'
      };
    } catch (error) {
      console.error('Reset password error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to reset password'
      };
    }
  }

  // Get user subscriptions
  async getUserSubscriptions() {
    try {
      const response = await axios.get('/auth/subscriptions');
      
      return {
        success: true,
        subscriptions: response.data.subscriptions
      };
    } catch (error) {
      console.error('Get subscriptions error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to get subscriptions'
      };
    }
  }

  // Update user preferences
  async updatePreferences(preferences) {
    try {
      const response = await axios.put('/auth/preferences', preferences);
      
      // Update local user data
      const updatedUser = response.data.user;
      localStorage.setItem('fnd_user', JSON.stringify(updatedUser));
      
      return {
        success: true,
        message: 'Preferences updated successfully',
        user: updatedUser
      };
    } catch (error) {
      console.error('Update preferences error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update preferences'
      };
    }
  }

  // Delete account
  async deleteAccount() {
    try {
      await axios.delete('/auth/account');
      
      // Sign out user locally
      this.signOut();
      
      return {
        success: true,
        message: 'Account deleted successfully'
      };
    } catch (error) {
      console.error('Delete account error:', error);
      // Even if API fails, sign out the user to prevent inconsistent state
      this.signOut(); 
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete account'
      };
    }
  }
}

// Create and export a singleton instance
const authService = new AuthService();
export default authService;

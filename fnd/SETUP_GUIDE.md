# FND Complete Setup Guide

## 🎯 Overview

This guide will help you set up the complete FND (Fake News Detection) application with authentication, subscription system, and MySQL backend.

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- MySQL Workbench
- Git

## 🚀 Backend Setup

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
```bash
cp env.example .env
```

### 4. Update .env File
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=fnd
DB_USER=root
DB_PASSWORD=Arshad@2804

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_EXPIRE=7d

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### 5. Set Up MySQL Database
1. Open MySQL Workbench
2. Connect to your MySQL server
3. Create a new database named `fnd`:
   ```sql
   CREATE DATABASE fnd;
   ```
4. Make sure your MySQL server is running on port 3306

### 6. Start Backend Server
```bash
npm run dev
```

The backend will automatically create the necessary tables when it starts.

## 🎨 Frontend Setup

### 1. Navigate to Frontend Directory
```bash
cd ..  # Go back to project root
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Frontend Development Server
```bash
npm start
```

## 🔧 Configuration

### Backend API Configuration
The backend is configured to run on `http://localhost:5000` and will automatically connect to your MySQL database.

### Frontend Configuration
The frontend runs on `http://localhost:3000` and is configured to communicate with the backend API.

## 📱 Features Available

### ✅ Authentication System
- **Sign Up**: `/signup` - Create new user accounts
- **Sign In**: `/signin` - User authentication
- **Dashboard**: `/dashboard` - User profile management
- **Protected Routes**: Authentication required for certain pages

### ✅ Subscription System
- **Membership Page**: `/membership` - Subscribe to newsletter
- **Email Notifications**: Welcome emails and daily news updates
- **Admin Panel**: `/admin` - Manage subscriptions and send emails

### ✅ News System
- **Home Page**: `/` - Latest news feed
- **News API**: Integrated with NewsData.io
- **Search**: News search functionality

### ✅ Contact System
- **Contact Form**: `/contact` - User inquiries
- **Email Integration**: EmailJS for sending emails

## 🗄️ Database Schema

### Users Table
- `id` - Primary key
- `firstName` - User's first name
- `lastName` - User's last name
- `email` - User's email (unique)
- `password` - Hashed password
- `role` - User role (user/admin/moderator)
- `preferences` - JSON field for user preferences
- `subscription` - JSON field for subscription info
- `profile` - JSON field for profile data
- `isActive` - Account status
- `isDeleted` - Soft delete flag
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

### Subscriptions Table
- `id` - Primary key
- `userId` - Foreign key to users table
- `email` - Subscriber email
- `isActive` - Subscription status
- `preferences` - JSON field for subscription preferences
- `unsubscribeToken` - Unique token for unsubscribing
- `subscribedAt` - Subscription date
- `unsubscribedAt` - Unsubscription date
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

## 🔐 Authentication Flow

1. **User Registration**:
   - User fills signup form
   - Data sent to `/api/auth/signup`
   - Password hashed and stored in database
   - JWT token generated and returned

2. **User Login**:
   - User enters credentials
   - Data sent to `/api/auth/signin`
   - Credentials verified against database
   - JWT token generated and stored in localStorage

3. **Protected Routes**:
   - JWT token sent with API requests
   - Backend verifies token and user status
   - Access granted or denied based on authentication

## 📧 Email System

### EmailJS Configuration
- **Service ID**: `service_k65qz6r`
- **Template ID**: `template_a0o1hdn`
- **Public Key**: `K_g1LxxKDQ1DAg0oZ`

### Email Types
- **Welcome Emails**: Sent on user registration
- **News Updates**: Daily news digest to subscribers
- **Contact Form**: User inquiries
- **Test Emails**: For testing functionality

## 🧪 Testing the System

### 1. Test User Registration
1. Go to `http://localhost:3000/signup`
2. Fill out the registration form
3. Check database for new user record
4. Verify welcome email is sent

### 2. Test User Login
1. Go to `http://localhost:3000/signin`
2. Enter registered credentials
3. Verify redirect to dashboard
4. Check navbar shows user name

### 3. Test Subscription System
1. Go to `http://localhost:3000/membership`
2. Subscribe with email
3. Check admin panel at `/admin`
4. Test sending news updates

### 4. Test Admin Panel
1. Go to `http://localhost:3000/admin`
2. View subscription statistics
3. Test email functionality
4. Manage subscribers

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Error**:
   - Ensure MySQL server is running
   - Check database credentials in `.env`
   - Verify database `fnd` exists

2. **Frontend Can't Connect to Backend**:
   - Ensure backend is running on port 5000
   - Check CORS configuration
   - Verify API endpoints

3. **Email Not Sending**:
   - Check EmailJS configuration
   - Verify email service limits
   - Test with email testing panel

4. **Authentication Issues**:
   - Check JWT secret in `.env`
   - Verify token expiration settings
   - Clear localStorage and try again

### Logs and Debugging

- **Backend Logs**: Check console output for API requests and errors
- **Frontend Logs**: Check browser console for JavaScript errors
- **Database Logs**: Check MySQL logs for connection issues

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/signup` - Register user
- `POST /api/auth/signin` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh token

### User Endpoints
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `PUT /api/user/preferences` - Update preferences

### News Endpoints
- `GET /api/news/latest` - Get latest news
- `GET /api/news/search` - Search news
- `GET /api/news/trending` - Get trending news

### Subscription Endpoints
- `POST /api/subscription/subscribe` - Subscribe to newsletter
- `POST /api/subscription/unsubscribe` - Unsubscribe
- `GET /api/subscription/stats` - Get statistics (Admin)

## 🎉 Success!

If everything is set up correctly, you should have:

- ✅ Backend API running on port 5000
- ✅ Frontend app running on port 3000
- ✅ MySQL database with user and subscription tables
- ✅ Working authentication system
- ✅ Email subscription functionality
- ✅ News feed integration
- ✅ Admin panel for management

## 🔄 Next Steps

1. **Customize the application** to your needs
2. **Add more features** like news categories, user roles
3. **Deploy to production** when ready
4. **Set up monitoring** and logging
5. **Add more security features** as needed

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Review the console logs for errors
3. Verify all configuration settings
4. Ensure all dependencies are installed correctly

Happy coding! 🚀




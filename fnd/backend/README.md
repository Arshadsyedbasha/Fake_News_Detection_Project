# FND Backend API

This is the backend API for the FND (Fake News Detection) application built with Node.js, Express, and MySQL.

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- MySQL Workbench (for database management)

### Installation

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp env.example .env
   ```

4. **Configure your .env file:**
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
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=7d

   # Email Configuration (for password reset)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password

   # Frontend URL
   FRONTEND_URL=http://localhost:3000

   # Rate Limiting
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

5. **Set up MySQL Database:**
   - Open MySQL Workbench
   - Create a new database named `fnd`
   - Make sure your MySQL server is running on port 3306
   - Update the database credentials in your `.env` file if needed

6. **Start the server:**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## 📊 Database Setup

The application will automatically create the necessary tables when you start the server. The following tables will be created:

- `users` - User accounts and profiles
- `subscriptions` - Newsletter subscriptions

### Manual Database Setup (Optional)

If you prefer to set up the database manually, you can run the following SQL commands in MySQL Workbench:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS fnd;
USE fnd;

-- The tables will be created automatically by Sequelize
-- when you start the server
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/signin` - Sign in user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/forgot-password` - Send password reset email
- `POST /api/auth/reset-password` - Reset password with token
- `POST /api/auth/signout` - Sign out user

### User Management
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `PUT /api/user/change-password` - Change password
- `PUT /api/user/preferences` - Update preferences
- `GET /api/user/subscriptions` - Get user subscriptions
- `PUT /api/user/subscriptions` - Update subscription preferences
- `DELETE /api/user/account` - Delete user account

### News
- `GET /api/news/latest` - Get latest news articles
- `GET /api/news/categories` - Get available categories
- `GET /api/news/countries` - Get available countries
- `GET /api/news/search` - Search news articles
- `GET /api/news/trending` - Get trending news

### Subscriptions
- `POST /api/subscription/subscribe` - Subscribe to newsletter
- `POST /api/subscription/unsubscribe` - Unsubscribe from newsletter
- `GET /api/subscription/unsubscribe/:token` - Unsubscribe with token
- `GET /api/subscription/subscribers` - Get all subscribers (Admin)
- `GET /api/subscription/stats` - Get subscription statistics (Admin)
- `DELETE /api/subscription/:id` - Delete subscription (Admin)
- `PUT /api/subscription/:id` - Update subscription (Admin)

## 🛡️ Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - Bcrypt for secure password storage
- **Rate Limiting** - Prevent API abuse
- **CORS Protection** - Configured for frontend domain
- **Helmet** - Security headers
- **Input Validation** - Express-validator for request validation

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment | development |
| `DB_HOST` | MySQL host | localhost |
| `DB_PORT` | MySQL port | 3306 |
| `DB_NAME` | Database name | fnd |
| `DB_USER` | Database user | root |
| `DB_PASSWORD` | Database password | Arshad@2804 |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_EXPIRE` | JWT expiration | 7d |
| `FRONTEND_URL` | Frontend URL | http://localhost:3000 |

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📦 Production Deployment

1. **Set environment variables for production:**
   ```env
   NODE_ENV=production
   DB_HOST=your_production_db_host
   DB_PASSWORD=your_production_password
   JWT_SECRET=your_production_jwt_secret
   ```

2. **Build and start:**
   ```bash
   npm start
   ```

## 🔍 Troubleshooting

### Common Issues

1. **Database Connection Error:**
   - Ensure MySQL server is running
   - Check database credentials in `.env`
   - Verify database `fnd` exists

2. **Port Already in Use:**
   - Change `PORT` in `.env` file
   - Or kill the process using the port

3. **JWT Secret Error:**
   - Set a strong `JWT_SECRET` in `.env`

### Logs

The server logs important information to the console:
- Database connection status
- API requests and errors
- Authentication events

## 📚 API Documentation

For detailed API documentation, visit: `http://localhost:5000/api/health`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.




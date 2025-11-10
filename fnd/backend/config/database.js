const { Sequelize } = require('sequelize');

// Create Sequelize instance
const sequelize = new Sequelize(
  process.env.DB_NAME || 'fnd',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || 'Arshad@2804',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  }
);

const connectDB = async () => {
  try {
    // Test the connection
    await sequelize.authenticate();
    console.log('📊 MySQL Database Connected Successfully');
    
    // Sync database (create tables if they don't exist)
    try {
      await sequelize.sync();
      console.log('📋 Database tables synchronized (safe sync)');
    } catch (syncErr) {
      console.warn('Database sync warning (non-fatal):', syncErr && syncErr.message ? syncErr.message : syncErr);
    }
    
    // Handle connection events (not all Sequelize versions expose an EventEmitter)
    try {
      if (sequelize.connectionManager && typeof sequelize.connectionManager.on === 'function') {
        sequelize.connectionManager.on('disconnect', () => {
          console.log('MySQL disconnected');
        });
      }
    } catch (e) {
      // If connectionManager doesn't support events, skip silently
      console.log('Connection manager event hookup skipped:', e.message);
    }

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await sequelize.close();
      console.log('MySQL connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };

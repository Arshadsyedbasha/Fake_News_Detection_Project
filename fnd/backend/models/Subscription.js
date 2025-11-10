const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Subscription = sequelize.define('Subscription', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      isEmail: {
        msg: 'Please enter a valid email address'
      },
      notEmpty: {
        msg: 'Email is required'
      }
    }
  },
  phoneNumber: {
    type: DataTypes.STRING(20),
    allowNull: true,
    field: 'phone_number',
    validate: {
      is: {
        args: /^[\+]?[1-9][\d]{0,15}$/,
        msg: 'Please enter a valid phone number'
      }
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    field: 'is_active',
    defaultValue: true
  },
  subscriptionType: {
    type: DataTypes.ENUM('newsletter', 'alerts', 'digest'),
    field: 'subscription_type',
    defaultValue: 'newsletter'
  },
  preferences: {
    type: DataTypes.JSON,
    defaultValue: {
      frequency: 'daily',
      categories: [],
      language: 'en',
      smsEnabled: true,
      emailEnabled: true
    }
  },
  lastEmailSent: {
    type: DataTypes.DATE,
    field: 'last_email_sent',
    allowNull: true
  },
  lastSmsSent: {
    type: DataTypes.DATE,
    field: 'last_sms_sent',
    allowNull: true
  },
  emailCount: {
    type: DataTypes.INTEGER,
    field: 'email_count',
    defaultValue: 0
  },
  smsCount: {
    type: DataTypes.INTEGER,
    field: 'sms_count',
    defaultValue: 0
  },
  unsubscribeToken: {
    type: DataTypes.STRING(255),
    field: 'unsubscribe_token',
    allowNull: false,
    unique: true
  },
  subscribedAt: {
    type: DataTypes.DATE,
    field: 'subscribed_at',
    defaultValue: DataTypes.NOW
  },
  unsubscribedAt: {
    type: DataTypes.DATE,
    field: 'unsubscribed_at',
    allowNull: true
  },
  source: {
    type: DataTypes.ENUM('website', 'admin', 'api'),
    defaultValue: 'website'
  }
}, {
  tableName: 'subscriptions',
  indexes: [
    {
      unique: true,
      fields: ['email']
    },
    {
      fields: ['is_active']
    },
    {
      fields: ['user_id']
    },
    {
      unique: true,
      fields: ['unsubscribe_token']
    }
  ],
  hooks: {
    // Ensure case-insensitive unique email and token presence on create/update
    beforeValidate: async (subscription) => {
      if (subscription.email) {
        subscription.email = subscription.email.toLowerCase();
      }
    },
    beforeCreate: async (subscription) => {
      if (!subscription.unsubscribeToken) {
        const crypto = require('crypto');
        subscription.unsubscribeToken = crypto.randomBytes(32).toString('hex');
      }
    },
    beforeSave: async (subscription) => {
      if (!subscription.unsubscribeToken) {
        const crypto = require('crypto');
        subscription.unsubscribeToken = crypto.randomBytes(32).toString('hex');
      }
      if (subscription.email) {
        subscription.email = subscription.email.toLowerCase();
      }
    }
  }
});

// Instance methods
Subscription.prototype.unsubscribe = async function() {
  this.isActive = false;
  this.unsubscribedAt = new Date();
  return await this.save();
};

Subscription.prototype.updateLastEmailSent = async function() {
  this.lastEmailSent = new Date();
  this.emailCount += 1;
  return await this.save();
};

Subscription.prototype.updateLastSmsSent = async function() {
  this.lastSmsSent = new Date();
  this.smsCount += 1;
  return await this.save();
};

// Class methods
Subscription.findActiveSubscriptions = function() {
  return this.findAll({
    where: {
      isActive: true
    }
  });
};

Subscription.findByEmail = function(email) {
  // Find subscription by email regardless of isActive status so we can
  // reactivate or update existing subscriptions instead of attempting
  // to create duplicates that would violate unique constraints.
  return this.findOne({
    where: {
      email: email.toLowerCase()
    }
  });
};

module.exports = Subscription;

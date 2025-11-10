const nodemailer = require('nodemailer');
require('dotenv').config();

let transporter;
let usingTestAccount = false;

async function createTransporter() {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT, 10) || 587,
      secure: process.env.EMAIL_SECURE === 'true' || false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    try {
      await transporter.verify();
      console.log('📧 Mailer is ready');
    } catch (err) {
      console.log('⚠️ Mailer verification failed:', err && err.message ? err.message : err);
    }
  } else {
    // Create Ethereal test account for development if no credentials provided
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      usingTestAccount = true;
      console.log('📧 Using Ethereal test account for email; preview URLs will be available in logs');
    } catch (err) {
      console.log('⚠️ Failed to create test email account:', err && err.message ? err.message : err);
    }
  }
}

// initialize transporter immediately
createTransporter();

async function sendMail({ to, subject, html, text }) {
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER || 'no-reply@fnd.local';
  if (!transporter) {
    await createTransporter();
  }
  try {
    const info = await transporter.sendMail({ from, to, subject, html, text });
    console.log(`✉️ Email sent to ${to}: ${info.messageId || '(no id)'}${usingTestAccount ? ' (ethereal preview available)' : ''}`);
    if (usingTestAccount) {
      const url = nodemailer.getTestMessageUrl(info);
      if (url) console.log('🔗 Preview URL:', url);
    }
    return info;
  } catch (err) {
    console.error('Error sending email to', to, err && err.message ? err.message : err);
    throw err;
  }
}

module.exports = { sendMail, transporter };

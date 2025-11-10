import emailjs from 'emailjs-com';

// Centralized EmailJS config (same values currently used in emailService)
const SERVICE_ID = 'service_k65qz6r';
const TEMPLATE_ID = 'template_a0o1hdn';
const PUBLIC_KEY = 'K_g1LxxKDQ1DAg0oZ';

let initialized = false;

export function initEmail() {
  if (initialized) return true;
  try {
    emailjs.init(PUBLIC_KEY);
    initialized = true;
    return true;
  } catch (err) {
    console.error('EmailJS init failed:', err);
    return false;
  }
}

// Send a simple welcome email
export async function sendWelcomeEmail(toEmail, toName = 'FND Subscriber') {
  try {
    if (!initialized) initEmail();
    const templateParams = {
      user_email: toEmail,
      to_name: toName,
      from_name: 'FND Team',
      subject: 'Welcome to FND Membership! 🎉',
      message: `Welcome to FND Membership!\n\nThank you for subscribing to our newsletter. You will now receive daily verified news updates and alerts.\n\nBest regards,\nThe FND Team`
    };

    const res = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
    return { success: true, result: res };
  } catch (error) {
    console.error('sendWelcomeEmail error:', error);
    return { success: false, error: error?.message || 'Failed to send welcome email' };
  }
}

// Send a custom email with subject/message
export async function sendCustomEmail(toEmail, subject, message, toName = 'FND Subscriber') {
  try {
    if (!initialized) initEmail();
    const templateParams = {
      user_email: toEmail,
      to_name: toName,
      from_name: 'FND Team',
      subject,
      message
    };
    const res = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
    return { success: true, result: res };
  } catch (error) {
    console.error('sendCustomEmail error:', error);
    return { success: false, error: error?.message || 'Failed to send email' };
  }
}

// Convenience default export
const email = { initEmail, sendWelcomeEmail, sendCustomEmail };
export default email;





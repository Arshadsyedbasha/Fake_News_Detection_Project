// jobs/newsletterJob.js
const cron = require("node-cron");
const Subscription = require("../models/Subscription");
const { sendMail } = require("../services/mailer");
const NewsService = require("../services/newsUpdateService");

// ------------------------------------------------------------------
// Utility: Create styled HTML template
// ------------------------------------------------------------------
function renderNewsletterHtml(items, userEmail) {
  const list = items
    .map(
      (i) => `
      <li style="margin-bottom: 15px;">
        <a href="${i.url}" target="_blank" style="font-weight:600; color:#2a5bff; text-decoration:none;">
          ${i.title}
        </a>
        <p style="margin:6px 0; color:#555;">${i.description || ""}</p>
      </li>`
    )
    .join("");

  const unsubscribeLink = `${process.env.APP_URL || "https://yourapp.com"}/unsubscribe?email=${encodeURIComponent(
    userEmail
  )}`;

  return `
    <div style="font-family:Arial, sans-serif; background:#f8f9ff; padding:25px; border-radius:10px;">
      <h2 style="text-align:center; color:#2a5bff;">📰 Your Daily FND News</h2>
      <p style="text-align:center; color:#333;">Here are today's top stories:</p>
      <ul style="list-style:none; padding:0;">${list}</ul>
      <hr style="margin:25px 0; border:none; border-top:1px solid #ddd;">
      <p style="font-size:13px; color:#888; text-align:center;">
        You received this email because you subscribed to FND News.<br/>
        <a href="${unsubscribeLink}" style="color:#2a5bff;">Unsubscribe</a> | 
        <a href="${process.env.APP_URL || "https://yourapp.com"}" style="color:#2a5bff;">Visit Website</a>
      </p>
    </div>
  `;
}

// ------------------------------------------------------------------
// Core job: Send newsletters
// ------------------------------------------------------------------
async function sendNewsletters(frequency = "daily") {
  try {
    console.log(`🕒 Running ${frequency} newsletter job...`);

    const subs = await Subscription.findAll({
      where: { isActive: true },
    });

    if (!subs || subs.length === 0) {
      console.log("⚠️ No active subscribers found");
      return;
    }

    const items = await NewsService.getLatestItems({ limit: 10 });
    if (!items || items.length === 0) {
      console.log("⚠️ No news items available to send");
      return;
    }

    for (const s of subs) {
      try {
        const html = renderNewsletterHtml(items, s.email);
        await sendMail({
          to: s.email,
          subject: `🗞️ ${frequency.charAt(0).toUpperCase() + frequency.slice(1)} FND News Digest`,
          html,
        });

        s.lastEmailSent = new Date();
        s.emailCount = (s.emailCount || 0) + 1;
        await s.save();

        console.log(`✅ Sent ${frequency} newsletter to ${s.email}`);
      } catch (err) {
        console.error(`❌ Failed to send to ${s.email}:`, err.message);
      }
    }

    console.log(`🎉 ${frequency} newsletter job finished`);
  } catch (err) {
    console.error(`Newsletter job error:`, err.message);
  }
}

// ------------------------------------------------------------------
// Scheduler control
// ------------------------------------------------------------------
let dailyTask, weeklyTask, monthlyTask;

function startNewsletterJobs() {
  if (dailyTask && weeklyTask && monthlyTask) return;

  // Daily - 8:00 AM
  dailyTask = cron.schedule("0 8 * * *", () => sendNewsletters("daily"), {
    timezone: process.env.TZ || "UTC",
  });

  // Weekly - Monday 8:00 AM
  weeklyTask = cron.schedule("0 8 * * MON", () => sendNewsletters("weekly"), {
    timezone: process.env.TZ || "UTC",
  });

  // Monthly - 1st day 8:00 AM
  monthlyTask = cron.schedule("0 8 1 * *", () => sendNewsletters("monthly"), {
    timezone: process.env.TZ || "UTC",
  });

  console.log("🗓️ Newsletter jobs scheduled: Daily, Weekly, Monthly");
}

function stopNewsletterJobs() {
  dailyTask?.stop();
  weeklyTask?.stop();
  monthlyTask?.stop();
  console.log("🛑 Newsletter jobs stopped");
}

module.exports = {
  startNewsletterJobs,
  stopNewsletterJobs,
  sendNewsletters,
};

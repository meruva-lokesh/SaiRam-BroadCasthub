const { Resend } = require('resend');

/**
 * Email Service — uses Resend (https://resend.com) for all transactional emails.
 *
 * Required env vars:
 *   RESEND_API_KEY   — your Resend API key (re_xxxx)
 *   EMAIL_FROM       — verified sender address (e.g. onboarding@resend.dev for testing)
 *   APP_NAME         — branding name shown in emails
 *   APP_URL          — base URL of your frontend (links in emails)
 */

const APP_NAME = process.env.APP_NAME || 'BroadcastHub';
const APP_URL = process.env.APP_URL || 'http://localhost:3000';
const FROM = process.env.EMAIL_FROM || 'onboarding@resend.dev';

// Lazy-init the Resend client so missing API key only warns, never crashes
let _resend = null;
const getClient = () => {
  if (!_resend) {
    if (!process.env.RESEND_API_KEY) {
      return null;
    }
    _resend = new Resend(process.env.RESEND_API_KEY);
  }
  return _resend;
};

/**
 * Generic send helper — silently logs errors so email failures never crash the API.
 */
const send = async ({ to, subject, html }) => {
  const client = getClient();
  if (!client) {
    console.warn('[EmailService] RESEND_API_KEY not configured — skipping email send.');
    return;
  }

  try {
    const { data, error } = await client.emails.send({
      from: `${APP_NAME} <${FROM}>`,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    });

    if (error) {
      console.error('[EmailService] Resend error:', error);
    } else {
      console.log(`[EmailService] Email sent → ${to} | id: ${data?.id}`);
    }
  } catch (err) {
    console.error('[EmailService] Failed to send email:', err.message);
  }
};

/* ── Shared HTML wrapper ─────────────────────────────────────────────── */
const wrapHtml = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width" />
  <style>
    body { margin: 0; padding: 0; background: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    .wrapper { max-width: 600px; margin: 32px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 16px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 28px 32px; }
    .header h1 { margin: 0; color: #fff; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .body { padding: 28px 32px; color: #374151; }
    .body p { margin: 0 0 16px; line-height: 1.6; }
    .otp-box { background: #f0f0ff; border: 2px solid #6366f1; border-radius: 12px; text-align: center; padding: 24px; margin: 24px 0; }
    .otp-box span { font-size: 44px; font-weight: 900; letter-spacing: 14px; color: #6366f1; }
    .btn { display: inline-block; background: #6366f1; color: #fff !important; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; margin: 16px 0; }
    .info-box { background: #f8fafc; border-left: 4px solid #6366f1; border-radius: 4px; padding: 16px; margin: 16px 0; }
    .footer { background: #f9fafb; padding: 16px 32px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header"><h1>⚡ ${APP_NAME}</h1></div>
    <div class="body">${content}</div>
    <div class="footer">${APP_NAME} · <a href="${APP_URL}" style="color:#6366f1">${APP_URL}</a></div>
  </div>
</body>
</html>`;

/* ── Email Templates ─────────────────────────────────────────────────── */

/**
 * Notify admin that a new user signed up and is awaiting approval.
 */
const sendSignupNotificationToAdmin = async (adminEmail, newUser) => {
  await send({
    to: adminEmail,
    subject: `[${APP_NAME}] New user signup: ${newUser.first_name} ${newUser.last_name}`,
    html: wrapHtml(`
      <h2 style="margin:0 0 8px;color:#1f2937;font-size:20px">New User Signup 🎉</h2>
      <p>A new user has registered and is waiting for your approval.</p>
      <div class="info-box">
        <p style="margin:0"><strong>Name:</strong> ${newUser.first_name} ${newUser.last_name}</p>
        <p style="margin:8px 0 0"><strong>Email:</strong> ${newUser.email}</p>
        <p style="margin:8px 0 0"><strong>Registered:</strong> ${new Date().toLocaleString()}</p>
      </div>
      <a href="${APP_URL}/admin/dashboard" class="btn">Review in Dashboard →</a>
    `),
  });
};

/**
 * Notify user that their account has been approved.
 */
const sendApprovalEmail = async (userEmail, userName) => {
  await send({
    to: userEmail,
    subject: `[${APP_NAME}] Your account has been approved! 🎉`,
    html: wrapHtml(`
      <h2 style="margin:0 0 8px;color:#1f2937;font-size:20px">You're approved, ${userName}! 🎉</h2>
      <p>An admin has reviewed and approved your account. You can now sign in and access all features of ${APP_NAME}.</p>
      <a href="${APP_URL}/login" class="btn">Sign In Now →</a>
      <p style="color:#6b7280;font-size:13px">If you didn't create this account, please ignore this email.</p>
    `),
  });
};

/**
 * Send OTP for forgot password flow.
 */
const sendOTPEmail = async (userEmail, userName, otp) => {
  const expiryMinutes = process.env.OTP_EXPIRE_MINUTES || 10;
  await send({
    to: userEmail,
    subject: `[${APP_NAME}] Your password reset OTP`,
    html: wrapHtml(`
      <h2 style="margin:0 0 8px;color:#1f2937;font-size:20px">Password Reset OTP</h2>
      <p>Hi <strong>${userName}</strong>, use the code below to reset your password.</p>
      <div class="otp-box"><span>${otp}</span></div>
      <p style="text-align:center;color:#6b7280;font-size:13px">This OTP expires in <strong>${expiryMinutes} minutes</strong>.</p>
      <p style="color:#6b7280;font-size:13px">If you didn't request this, you can safely ignore this email.</p>
    `),
  });
};

/**
 * Notify user that their password was changed successfully.
 */
const sendPasswordChangedEmail = async (userEmail, userName) => {
  await send({
    to: userEmail,
    subject: `[${APP_NAME}] Your password has been changed`,
    html: wrapHtml(`
      <h2 style="margin:0 0 8px;color:#1f2937;font-size:20px">Password Changed ✅</h2>
      <p>Hi <strong>${userName}</strong>, your password was successfully changed.</p>
      <p style="color:#dc2626;font-weight:600">If you did not make this change, please contact the admin immediately and change your password right away.</p>
      <a href="${APP_URL}/login" class="btn">Sign In →</a>
    `),
  });
};

/**
 * Notify a user about a new group message.
 */
const sendGroupMessageNotification = async (
  recipientEmail,
  recipientName,
  senderName,
  groupName,
  messagePreview
) => {
  await send({
    to: recipientEmail,
    subject: `[${APP_NAME}] New message in ${groupName}`,
    html: wrapHtml(`
      <h2 style="margin:0 0 8px;color:#1f2937;font-size:20px">New message in <em>${groupName}</em></h2>
      <p>Hi <strong>${recipientName}</strong>, <strong>${senderName}</strong> sent a message:</p>
      <div class="info-box">
        <p style="margin:0;color:#374151">${messagePreview}</p>
      </div>
      <a href="${APP_URL}/chats" class="btn">Open Chat →</a>
      <p style="color:#6b7280;font-size:12px">You're receiving this because you're a member of the <strong>${groupName}</strong> group.</p>
    `),
  });
};

module.exports = {
  sendSignupNotificationToAdmin,
  sendApprovalEmail,
  sendOTPEmail,
  sendPasswordChangedEmail,
  sendGroupMessageNotification,
};

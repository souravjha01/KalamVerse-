import nodemailer from 'nodemailer';

const createTransporter = () => {
  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || '').trim();
  const rawPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '';
  const pass = rawPass.replace(/\s+/g, '').trim();

  if (!user || !pass) {
    return null;
  }

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
};

export const sendOtpEmail = async (toEmail, otpCode, purpose = 'login') => {
  const transporter = createTransporter();
  if (!transporter) {
    throw new Error(
      'Email SMTP is not configured on the server. Add SMTP_USER and SMTP_PASS (Gmail App Password) to your .env file.'
    );
  }

  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || process.env.GMAIL_USER;
  const actionLabel = purpose === 'register' ? 'complete your KalamVerse registration' : 'sign in to KalamVerse';

  await transporter.sendMail({
    from: `"KalamVerse" <${fromAddress}>`,
    to: toEmail,
    subject: `${otpCode} is your KalamVerse verification code`,
    text: `Your KalamVerse OTP code is ${otpCode}. Use it to ${actionLabel}. This code expires in 10 minutes.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 28px; background: #0d1117; color: #f0f6fc; border-radius: 16px; border: 1px solid #30363d;">
        <h2 style="margin: 0 0 8px; font-size: 20px; color: #ffffff;">KalamVerse Verification</h2>
        <p style="margin: 0 0 20px; font-size: 14px; color: #8b949e;">Use the one-time code below to ${actionLabel}:</p>
        <div style="background: #161b22; border: 1px solid #30363d; border-radius: 12px; padding: 18px; text-align: center; letter-spacing: 8px; font-size: 30px; font-weight: 700; color: #2f81f7; font-family: monospace;">
          ${otpCode}
        </div>
        <p style="margin: 20px 0 0; font-size: 12px; color: #8b949e;">This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
};

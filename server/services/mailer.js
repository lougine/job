import nodemailer from "nodemailer";

const mailer = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
        : undefined,
    })
  : null;

export function canSendMail() {
  const settings = [
    process.env.SMTP_HOST,
    process.env.MAIL_FROM,
    process.env.SMTP_USER,
    process.env.SMTP_PASSWORD,
  ].join(" ");
  return Boolean(
    mailer &&
    process.env.MAIL_FROM &&
    !/example\.com|your-account|your-password/i.test(settings) &&
    (!process.env.SMTP_USER || process.env.SMTP_PASSWORD),
  );
}

export async function sendPasswordReset(user, resetUrl) {
  if (!canSendMail())
    throw new Error("Email delivery is not configured on the server.");
  await mailer.sendMail({
    from: process.env.MAIL_FROM,
    to: user.email,
    subject: "Reset your Opportune password",
    text: `Hi ${user.name},\n\nUse this link to choose a new password. It expires in one hour and can only be used once:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>Hi ${escapeHtml(user.name)},</p><p>Use the link below to choose a new password. It expires in one hour and can only be used once.</p><p><a href="${escapeHtml(resetUrl)}">Reset your password</a></p><p>If you did not request this, you can ignore this email.</p>`,
  });
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ],
  );
}

export async function notifyEmployer(application) {
  const employer = application.job?.employer;
  const to = employer?.email || process.env.EMPLOYER_NOTIFICATION_EMAIL;
  if (!canSendMail() || !to) return;
  await mailer.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: `New application: ${application.job.title}`,
    text: `${application.candidate.name} applied for ${application.job.title}.\nEmail: ${application.candidate.email}\nApplication ID: ${application.id}`,
  });
}

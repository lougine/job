import nodemailer from 'nodemailer';

const mailer = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
    })
  : null;

export async function notifyEmployer(application) {
  const employer = application.job?.employer;
  const to = employer?.email || process.env.EMPLOYER_NOTIFICATION_EMAIL;
  if (!mailer || !to) return;
  await mailer.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: `New application: ${application.job.title}`,
    text: `${application.candidate.name} applied for ${application.job.title}.\nEmail: ${application.candidate.email}\nApplication ID: ${application.id}`,
  });
}

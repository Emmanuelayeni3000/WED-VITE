import nodemailer from 'nodemailer';

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  attachments?: {
    filename: string;
    content: Buffer | string;
    contentId?: string;
    cid?: string;
  }[];
}

/**
 * Get a configured Nodemailer transporter.
 * Uses SMTP credentials from environment variables.
 */
const getTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587');
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error('SMTP configuration is incomplete. Please set SMTP_HOST, SMTP_USER, and SMTP_PASS environment variables.');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // Use SSL for port 465, TLS for others
    auth: {
      user,
      pass,
    },
  });
};

export const sendEmail = async ({ to, subject, html, from, attachments }: SendEmailOptions) => {
  const fromEmail = from || process.env.SMTP_FROM || process.env.SMTP_USER;

  if (!fromEmail) {
    throw new Error('SMTP_FROM or SMTP_USER is not defined in environment variables.');
  }

  try {
    const transporter = getTransporter();

    console.log('Attempting to send email to:', Array.isArray(to) ? to.join(', ') : to);
    console.log('From:', fromEmail);

    // Transform attachments to Nodemailer format
    const nodemailerAttachments = attachments?.map(att => ({
      filename: att.filename,
      content: att.content,
      cid: att.contentId || att.cid, // Content-ID for inline images
    }));

    const mailOptions = {
      from: `Elivra <${fromEmail}>`,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      attachments: nodemailerAttachments,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log('Email sent successfully, Message ID:', info.messageId);
    return { success: true, data: { id: info.messageId } };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred while sending email.';
    console.error('Send email exception:', errorMessage);
    return { success: false, error: errorMessage };
  }
};
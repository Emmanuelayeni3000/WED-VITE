import { Resend } from 'resend';

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  attachments?: {
    filename: string;
    content: Buffer | string;
    contentId?: string;
  }[];
}

/**
 * Get a fresh Resend instance.
 * We create this per-request to ensure we always use the current API key,
 * which is important in serverless environments where modules may be cached.
 */
const getResendClient = () => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey === 're_placeholder_key_for_build') {
    throw new Error('RESEND_API_KEY is not defined in environment variables.');
  }
  return new Resend(apiKey);
};

export const sendEmail = async ({ to, subject, html, from = process.env.RESEND_FROM_EMAIL, attachments }: SendEmailOptions) => {
  if (!from) {
    throw new Error('RESEND_FROM_EMAIL is not defined in environment variables.');
  }

  try {
    const resend = getResendClient();

    console.log('Attempting to send email to:', Array.isArray(to) ? to.join(', ') : to);
    console.log('From:', from);

    interface EmailPayload {
      from: string;
      to: string[];
      subject: string;
      html: string;
      attachments?: {
        filename: string;
        content: Buffer | string;
        contentId?: string;
      }[];
    }

    const payload: EmailPayload = {
      from: `Elivra <${from}>`,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    };

    if (attachments) {
      payload.attachments = attachments;
    }

    const { data, error } = await resend.emails.send(payload);

    if (error) {
      console.error('Resend API error:', JSON.stringify(error, null, 2));
      return { success: false, error: error.message };
    }

    console.log('Email sent successfully, ID:', data?.id);
    return { success: true, data };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred while sending email.';
    console.error('Send email exception:', errorMessage);
    return { success: false, error: errorMessage };
  }
};
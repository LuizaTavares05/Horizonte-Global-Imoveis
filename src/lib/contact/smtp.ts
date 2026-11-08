import nodemailer from 'nodemailer';
import type { Contact } from './validation';
import type { contactEmail } from './template';

type Environment = Record<string, string | undefined>;
const mailbox = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
export class SmtpContactError extends Error {
  safeToRetry: boolean;
  category: string;
  constructor(safeToRetry: boolean, category = 'smtp_failed') { super('SMTP indisponível.'); this.safeToRetry = safeToRetry; this.category = category; }
}

export function smtpConfig(env: Environment) {
  const user = env.SMTP_USER?.trim() ?? '';
  const password = env.SMTP_PASS?.replace(/\s/g, '') ?? '';
  const to = env.CONTACT_TO_EMAIL?.trim() ?? '';
  const host = env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(env.SMTP_PORT || '465');
  if (host !== 'smtp.gmail.com' || ![465, 587].includes(port) || !mailbox.test(user) || !mailbox.test(to) || /[\r\n]/.test(user + to) || !password) throw new SmtpContactError(true, 'configuration');
  return {
    to, user,
    transport: { host, port, secure: port === 465, requireTLS: true, auth: { user, pass: password },
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
      logger: false, debug: false, disableFileAccess: true, disableUrlAccess: true },
  };
}

export function createSmtpDelivery(createTransport = nodemailer.createTransport, environment: () => Environment = () => process.env) {
  return async (mail: ReturnType<typeof contactEmail>, contact: Contact, key: string) => {
    const config = smtpConfig(environment());
    const transport = createTransport(config.transport);
    try {
      const receipt = await transport.sendMail({
        from: { name: 'Horizonte Global Imóveis', address: config.user },
        to: config.to,
        ...(contact.email ? { replyTo: contact.email } : {}),
        ...mail,
        messageId: `<contact-${key}@${config.user.split('@')[1]}>`,
        disableFileAccess: true, disableUrlAccess: true,
      });
      if (!receipt.accepted?.length || receipt.rejected?.length) throw new SmtpContactError(true);
      return { id: receipt.messageId };
    } catch (error) {
      if (error instanceof SmtpContactError) throw error;
      // Authentication, connection refusal and explicit SMTP rejection precede acceptance.
      const code = error && typeof error === 'object' && 'code' in error ? error.code : '';
      const category = ['EAUTH', 'ECONNECTION', 'EDNS', 'EENVELOPE', 'EMESSAGE', 'ETIMEDOUT', 'ESOCKET'].includes(String(code)) ? String(code) : 'smtp_failed';
      throw new SmtpContactError(['EAUTH', 'ECONNECTION', 'EDNS', 'EENVELOPE', 'EMESSAGE'].includes(String(code)), category);
    } finally { transport.close(); }
  };
}

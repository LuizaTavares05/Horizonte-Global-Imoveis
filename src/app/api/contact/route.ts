import { createContactHandler } from '@/lib/contact/handler';
import { createSmtpDelivery } from '@/lib/contact/smtp';

export const runtime = 'nodejs';
export const POST = createContactHandler({ deliver: createSmtpDelivery() });

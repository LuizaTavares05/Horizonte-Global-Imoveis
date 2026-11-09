import { createContactHandler } from '@/lib/contact/handler';
import { createSmtpDelivery } from '@/lib/contact/smtp';
import { site } from '@/lib/site';

export const runtime = 'nodejs';
export const POST = createContactHandler({ origin: site.url, deliver: createSmtpDelivery() });

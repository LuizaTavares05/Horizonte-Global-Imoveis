import { site } from '@/lib/site';

// Floating WhatsApp button. The number comes from site.contact (src/lib/site.ts),
// the same official channel used by the header, footer and contact page.
// The handset is translated so it sits at the centre of the bubble's circle (11.9, 11.85).
export function WhatsAppFloat({ label }: { label: string }) {
  return <a className="whatsapp-float" href={site.contact} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.5 21.5l4.9-1.3A9.4 9.4 0 1 0 12 2.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path transform="translate(-1.1 .2)" d="M8.6 7.4c.2-.4.5-.5.8-.5h.6c.2 0 .4.1.5.4l.8 1.8c.1.3 0 .5-.1.7l-.6.7c-.1.2-.2.4 0 .6a6.9 6.9 0 0 0 3 2.8c.2.1.5.1.6-.1l.7-.8c.2-.2.5-.3.8-.2l1.8.8c.3.1.4.3.4.6v.5c0 .5-.2.9-.6 1.2-.9.6-2 .7-3.2.3a10.4 10.4 0 0 1-5.6-5.3c-.5-1.2-.5-2.5.1-3.5Z" fill="currentColor" />
    </svg>
  </a>;
}

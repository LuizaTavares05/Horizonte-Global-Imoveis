export function ConsultantContactIcon({ name }: { name: 'instagram' | 'email' | 'phone' | 'whatsapp' }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {name === 'instagram' && <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.8" r=".9" fill="currentColor" stroke="none" /></>}
    {name === 'email' && <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 6 8 6 8-6" /></>}
    {name === 'phone' && <path d="M21 16.9v2.7a1.8 1.8 0 0 1-2 1.8A17.7 17.7 0 0 1 3.6 6a1.8 1.8 0 0 1 1.8-2h2.7a1.8 1.8 0 0 1 1.8 1.5c.1.9.3 1.8.6 2.6a1.8 1.8 0 0 1-.4 1.9L9 11.1a14.2 14.2 0 0 0 3.9 3.9l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.7.5 2.6.6a1.8 1.8 0 0 1 1.5 1.8Z" />}
    {name === 'whatsapp' && <><path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.5 21.5l4.9-1.3A9.4 9.4 0 1 0 12 2.5Z" /><path transform="translate(-1.1 .2)" d="M8.6 7.4c.2-.4.5-.5.8-.5h.6c.2 0 .4.1.5.4l.8 1.8c.1.3 0 .5-.1.7l-.6.7c-.1.2-.2.4 0 .6a6.9 6.9 0 0 0 3 2.8c.2.1.5.1.6-.1l.7-.8c.2-.2.5-.3.8-.2l1.8.8c.3.1.4.3.4.6v.5c0 .5-.2.9-.6 1.2-.9.6-2 .7-3.2.3a10.4 10.4 0 0 1-5.6-5.3c-.5-1.2-.5-2.5.1-3.5Z" fill="currentColor" stroke="none" /></>}
  </svg>;
}

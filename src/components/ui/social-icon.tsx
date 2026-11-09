export type SocialNetwork = 'instagram' | 'youtube' | 'tiktok';

export function SocialIcon({ network }: { network: SocialNetwork }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true" focusable="false">
    {network === 'instagram' && <g stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /></g>}
    {network === 'youtube' && <><rect x="2" y="5" width="20" height="14" rx="4" stroke="currentColor" strokeWidth="1.7" /><path d="m10 8 6 4-6 4V8Z" fill="currentColor" /></>}
    {network === 'tiktok' && <path fill="currentColor" d="M14 2h3a5 5 0 0 0 5 5v3a8 8 0 0 1-5-1.75V16a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3V2Z" />}
  </svg>;
}

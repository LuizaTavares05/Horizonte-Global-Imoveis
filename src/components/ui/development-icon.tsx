export type DevelopmentIconName = 'building' | 'investment' | 'land' | 'estate' | 'nature';

export function DevelopmentIcon({ name }: { name: DevelopmentIconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {name === 'building' && <><path d="M4 21V5.5L12 3v18" /><path d="M12 8.5 20 11v10" /><path d="M2.5 21h19" /><path d="M7 8h2M7 11.5h2M7 15h2M15 13.5h2M15 17h2" /></>}
    {name === 'investment' && <><path d="M3 20h18" /><path d="M5 16.5 10 11.5l3.5 3L20 8" /><path d="M15.5 8H20v4.5" /></>}
    {name === 'land' && <><path d="m2.5 19 5.5-8 4 5 3-3.5 6.5 6.5Z" /><path d="M12 7V3.5l4 1.6-4 1.6" /></>}
    {name === 'estate' && <><path d="M3.5 21V10L12 4l8.5 6v11" /><path d="M9.5 21v-6h5v6" /><path d="M2 21h20" /></>}
    {name === 'nature' && <><path d="M5 19c0-8 5-13.5 14.5-14.5C19 14 13.5 19 5 19Z" /><path d="M5 19c3.5-4 6.5-6.5 10-8.5" /></>}
  </svg>;
}

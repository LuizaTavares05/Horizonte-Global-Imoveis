import { redirect } from 'next/navigation';
import { site } from '@/lib/site';

export default function AdvertisePage() {
  redirect(`${site.originalUrl}/anuncie`);
}

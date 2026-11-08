import { redirect } from 'next/navigation';
import { site } from '@/lib/site';

// Demo slugs have no equivalent listing on the live portal.
export default function PropertyPage() {
  redirect(site.catalog);
}

'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { captureLeadAttribution } from '@/lib/leads';

export function LeadAttribution() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(() => { captureLeadAttribution(searchParams.toString()); }, [pathname, searchParams]);
  return null;
}

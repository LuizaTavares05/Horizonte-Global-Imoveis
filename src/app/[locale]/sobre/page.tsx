import { redirect } from 'next/navigation';
import { initLocale, type LocaleProps } from '@/i18n/server';
import { localizedHref } from '@/i18n/routing';

export default async function AboutPage({ params }: LocaleProps) {
  redirect(localizedHref(await initLocale(params), '/#sobre-nos'));
}

import { useLocale, useMessages } from 'next-intl';
import type messages from '../../messages/pt-BR.json';
import { localizedHref, type Locale } from './routing';

export type Copy = typeof messages;
export function useCopy(): Copy { return useMessages() as unknown as Copy; }
export function useLocaleHref() {
  const locale = useLocale() as Locale;
  return (href: string) => localizedHref(locale, href);
}

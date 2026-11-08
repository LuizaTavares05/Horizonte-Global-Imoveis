import { initLocale, localeCopy, localizedMetadata, type LocaleProps } from '@/i18n/server';
import { localizedHref } from '@/i18n/routing';
import { Lines } from '@/components/ui/lines';
import Image from 'next/image';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { InternalTheme } from '@/components/theme/internal-theme';
import { ButtonLink } from '@/components/ui/button-link';
import { ConsultantContactIcon } from '@/components/ui/consultant-contact-icon';
import { teamMembers } from '@/lib/team';

export async function generateMetadata({ params }: LocaleProps) { return { ...await localizedMetadata(params, 'team', '/equipe'), robots: { index: false, follow: true } }; }

export default async function TeamPage({ params }: LocaleProps) {
  const locale = await initLocale(params);
  const copy = (await localeCopy(locale)).team;
  return <InternalTheme>
    <Header surface="light" solid />
    <main id="conteudo" className="inner-page team-page container">
      <header className="team-page__heading">
        <p className="eyebrow">Horizonte Global</p>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>
      <div className="team-page__layout">
        <aside className="team-introduction" aria-labelledby="team-introduction-heading">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h2 id="team-introduction-heading"><Lines text={copy.heading} /></h2>
          <p>{copy.p1}</p>
          <p>{copy.p2}</p>
          <ButtonLink href={localizedHref(locale, '/contato#conteudo')}>{copy.contact}</ButtonLink>
        </aside>
        <section className="team-directory" aria-labelledby="team-directory-heading">
          <header className="team-directory__heading"><h2 id="team-directory-heading">{copy.profiles}</h2><span>{teamMembers.length} {copy.illustrative}</span></header>
          <ul className="team-grid">
            {teamMembers.map((member, index) => <li key={member.id}>
              <article id={`consultor-${member.id}`} className="team-member" aria-labelledby={`name-${member.id}`} tabIndex={-1}>
                <div className="team-member__portrait"><Image src={member.image} width={1024} height={1536} sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 30vw" alt={`${copy.portrait} ${member.name}`} loading={index < 2 ? 'eager' : 'lazy'} /></div>
                <div className="team-member__body">
                  <h3 id={`name-${member.id}`}>{member.name}</h3>
                  <p className="team-member__role">{copy[member.id.split('-')[0] as 'marina' | 'rafael' | 'camila' | 'andre'].role}</p>
                  <p className="team-member__introduction">{copy[member.id.split('-')[0] as 'marina' | 'rafael' | 'camila' | 'andre'].biography}</p>
                  <div className="team-member__actions">
                    <a href={`#consultor-${member.id}`} aria-label={`${copy.instagram} ${member.name}`} title={`${copy.instagram} ${member.name}`}><ConsultantContactIcon name="instagram" /></a>
                    <div className="team-member__contact-actions">
                      <a href={`#consultor-${member.id}`} aria-label={`${copy.email} ${member.name}`} title={`${copy.email} ${member.name}`}><ConsultantContactIcon name="email" /></a>
                      <a href={`#consultor-${member.id}`} aria-label={`${copy.phone} ${member.name}`} title={`${copy.phone} ${member.name}`}><ConsultantContactIcon name="phone" /></a>
                    </div>
                  </div>
                </div>
              </article>
            </li>)}
          </ul>
        </section>
      </div>
    </main>
    <SiteFooter />
  </InternalTheme>;
}

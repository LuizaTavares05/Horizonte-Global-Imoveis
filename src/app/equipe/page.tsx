import type { Metadata } from 'next';
import Image from 'next/image';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { InternalTheme } from '@/components/theme/internal-theme';
import { ButtonLink } from '@/components/ui/button-link';
import { ConsultantContactIcon } from '@/components/ui/consultant-contact-icon';
import { teamMembers } from '@/lib/team';

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: 'Equipe | Horizonte Global',
  description: 'Conheça a proposta de atendimento e relacionamento da equipe Horizonte Global. Página de apresentação com perfis ilustrativos.',
  alternates: { canonical: '/equipe' },
  openGraph: { title: 'Equipe | Horizonte Global', url: '/equipe' },
};

export default function TeamPage() {
  return <InternalTheme>
    <Header surface="light" solid />
    <main id="conteudo" className="inner-page team-page container">
      <header className="team-page__heading">
        <p className="eyebrow">Horizonte Global</p>
        <h1>Nossa equipe.</h1>
        <p>Um olhar atento. Uma conversa próxima. Novos horizontes, juntos.</p>
      </header>
      <div className="team-page__layout">
        <aside className="team-introduction" aria-labelledby="team-introduction-heading">
          <p className="eyebrow">Pessoas em primeiro lugar</p>
          <h2 id="team-introduction-heading">Perto de você,<br />em cada etapa.</h2>
          <p>Na Horizonte Global, a confiança nasce da escuta e se fortalece com presença. Nossa forma de trabalhar valoriza cada história e respeita o seu momento.</p>
          <p>Conheça o nosso jeito de atender e converse com a equipe sobre o que faz sentido para você.</p>
          <ButtonLink href="/contato#conteudo">Fale com a equipe</ButtonLink>
        </aside>
        <section className="team-directory" aria-labelledby="team-directory-heading">
          <header className="team-directory__heading"><h2 id="team-directory-heading">Conheça os perfis</h2><span>{teamMembers.length} perfis ilustrativos</span></header>
          <ul className="team-grid">
            {teamMembers.map((member, index) => <li key={member.id}>
              <article id={`consultor-${member.id}`} className="team-member" aria-labelledby={`name-${member.id}`} tabIndex={-1}>
                <div className="team-member__portrait"><Image src={member.image} width={1024} height={1536} sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 30vw" alt={`Retrato fictício de ${member.name}`} loading={index < 2 ? 'eager' : 'lazy'} /></div>
                <div className="team-member__body">
                  <h3 id={`name-${member.id}`}>{member.name}</h3>
                  <p className="team-member__role">{member.role}</p>
                  <p className="team-member__introduction">{member.biography}</p>
                  <div className="team-member__actions">
                    <a href={`#consultor-${member.id}`} aria-label={`Instagram de ${member.name}`} title={`Instagram de ${member.name}`}><ConsultantContactIcon name="instagram" /></a>
                    <div className="team-member__contact-actions">
                      <a href={`#consultor-${member.id}`} aria-label={`Email de ${member.name}`} title={`Email de ${member.name}`}><ConsultantContactIcon name="email" /></a>
                      <a href={`#consultor-${member.id}`} aria-label={`Telefone de ${member.name}`} title={`Telefone de ${member.name}`}><ConsultantContactIcon name="phone" /></a>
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

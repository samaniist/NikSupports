import type { Metadata } from 'next';
import Icon from '../ui-icon';
import TeamDirectory from './team-directory';
import { members } from './members';

export const metadata: Metadata = {
  title: 'Meet Our Team | Nik Supports',
  description: 'Meet Nikoo, Amin, Shima, Saman, Niki and Paul — the people behind Nik Supports in Melbourne.',
};

export default function TeamPage() {
  return (
    <>
      <main id="main" className="team-page">
        <section className="team-hero" aria-labelledby="team-title">
          <div className="team-hero-copy">
            <p>Meet Our Team</p>
            <h1 id="team-title">The people<br/>beside <em>you.</em></h1>
            <a className="team-person-link" href="#nikoo">Meet the team <Icon kind="diagonal"/></a>
          </div>
          <div className="team-hero-art" aria-label="Explore our team and external consultant">
            <div className="team-hero-ring team-hero-ring-outer" aria-hidden="true"/>
            <div className="team-hero-ring team-hero-ring-inner" aria-hidden="true"/>
            {members.map((member, index) => <a key={member.id} href={'#' + member.id} className={'team-hero-orb team-hero-orb-' + (index + 1) + ' team-orb-' + member.colour} aria-label={'Meet ' + member.name}><span>{member.initials}</span><small>{member.first}</small></a>)}
            <div className="team-hero-centre" aria-hidden="true">Together.</div>
          </div>
        </section>
        <TeamDirectory/>
        <section className="team-closing">
          <h2>Let’s start with<br/><em>a hello.</em></h2>
          <a href="/#start-a-conversation" className="primary">Get in touch <Icon kind="diagonal"/></a>
        </section>
      </main>
    </>
  );
}

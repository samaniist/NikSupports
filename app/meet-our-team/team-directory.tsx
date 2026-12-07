'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '../ui-icon';
import { members } from './members';

export default function TeamDirectory() {
  const [active, setActive] = useState(members[0].id);
  const directory = useRef<HTMLElement>(null);

  useEffect(() => {
    const articles = directory.current?.querySelectorAll<HTMLElement>('.team-profile');
    if (!articles?.length) return;
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
        else visible.delete(entry.target.id);
      }
      const first = [...visible.entries()].sort((a,b) => b[1] - a[1])[0];
      if (first) setActive(first[0]);
    }, { rootMargin: '-18% 0px -45% 0px', threshold: [0, .15, .35, .6] });
    articles.forEach(article => observer.observe(article));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="team-directory" ref={directory} aria-label="Meet the team">
      <aside className="team-index">
        <p className="team-index-label">Get to know us</p>
        <nav aria-label="Team members">
          {members.map((member, index) => (
            <a key={member.id} className={active === member.id ? 'team-index-active' : ''} href={'#' + member.id} aria-current={active === member.id ? 'location' : undefined}>
              <span className="team-index-number">{String(index + 1).padStart(2, '0')}</span>
              <span><strong>{member.name}</strong><small>{member.role}</small></span>
              <Icon kind="diagonal"/>
            </a>
          ))}
        </nav>
      </aside>
      <div className="team-profiles">
        {members.map((member, index) => (
          <article className={'team-profile team-profile-' + member.colour} id={member.id} key={member.id} aria-labelledby={member.id + '-name'}>
            <div className="team-person-heading">
              <div className="team-person-identity">
                <span className="team-person-role">{member.role}</span>
                <h2 id={member.id + '-name'}>{member.first}<br/><em>{member.name.slice(member.first.length + 1)}</em></h2>
                {member.credentials && <p className="team-credentials">{member.credentials}</p>}
                {member.details && <p className="team-details">{member.details}</p>}
              </div>
              <div className={'team-monogram team-monogram-' + member.colour} aria-hidden="true">
                <div className="team-monogram-orbit"/><div className="team-monogram-petal"/><span>{member.initials}</span>
                <i>{String(index + 1).padStart(2, '0')}</i>
              </div>
            </div>
            <div className="team-person-bio">
              {member.bio.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
              {member.id === 'nikoo' && <a className="team-person-link" href="/#start-a-conversation">Get in touch with Nikoo <Icon kind="diagonal"/></a>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

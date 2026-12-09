import type { Metadata } from 'next';
import Icon from '../ui-icon';
import ServiceArt from './service-art';
import ServiceSection from './service-section';
import { serviceGroups } from './service-data';

export const metadata: Metadata = {
  title: 'Disability & NDIS Support Services | Nik Supports',
  description: 'Explore disability and NDIS support in Melbourne: behaviour support, specialist support coordination, psychosocial recovery, allied health and everyday life services.',
};

export default function OurServices() {
  return <main id="main" className="support-page">
    <section className="support-hero" aria-labelledby="support-title">
      <div className="support-hero-intro"><p className="support-eyebrow">Our services <span/> Melbourne &amp; online</p><h1 id="support-title">Support for<br/><em>real life.</em></h1><p>Different needs. Different days. Different goals.<br/> Find support that feels right for you.</p></div>
      <nav className="support-hero-nav" aria-label="Explore support categories">
        {serviceGroups.map(group=><a href={'#'+group.id} key={group.id} className={'support-door support-door-'+group.tone}>
          <div className="support-door-top"><span>{group.number} /</span><span>{group.items.length} services</span></div>
          <ServiceArt tone={group.tone}/>
          <div className="support-door-bottom"><h2>{group.title}</h2><span className="support-door-arrow"><Icon kind="diagonal"/></span></div>
        </a>)}
      </nav>
      <p className="support-hero-hint">Not sure where to start? <a href="/#start-a-conversation">We can work it out together. <Icon kind="diagonal"/></a></p>
    </section>
    {serviceGroups.map(group=><ServiceSection group={group} key={group.id}/>)}
    <section className="support-next"><div><p className="support-eyebrow">Your next step</p><h2>Start with what<br/><em>matters to you.</em></h2></div><div><p>There’s no need to choose a service before getting in touch. Tell us a little about what you need, and we can talk through the options together.</p><a href="/#start-a-conversation" className="primary">Ask about support <Icon kind="diagonal"/></a></div></section>
  </main>;
}

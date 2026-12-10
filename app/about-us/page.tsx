import type { Metadata } from 'next';
import Icon from '../ui-icon';
import { members } from '../meet-our-team/members';

export const metadata: Metadata = {
  title: 'About Us | Nik Supports',
  description: 'Discover the story, vision and mission behind Nik Supports — disability and NDIS support grounded in listening, lived experience, choice and respect.',
};

const principles = [
  {number:'01', title:'Listen before we lead.', text:'We start with what matters to you, what feels comfortable and how you prefer to communicate. You can take your time, ask questions or change your mind.'},
  {number:'02', title:'Keep your choices yours.', text:'You know your life best. We work with you and the people you choose, so your preferences remain part of the decisions that affect your support.'},
  {number:'03', title:'Make support fit real life.', text:'We care about the routines, relationships and experiences that matter to you. Together, we explore practical next steps that make sense in your everyday life.'},
];

export default function AboutPage() {
  return <main id="main" className="about-page">
    <section className="about-hero" aria-labelledby="about-title">
      <div className="about-hero-copy"><p className="about-eyebrow">About Nik Supports <span/> Melbourne &amp; online</p><h1 id="about-title">See the person.<br/><em>Not just the plan.</em></h1><p>Disability and NDIS support built around listening, connection and your choices. Because your life is so much more than your support needs.</p><a href="#our-story" className="about-text-link">Discover our story <Icon kind="diagonal"/></a></div>
      <div className="about-hero-art" aria-hidden="true"><div className="about-hero-orbit about-hero-orbit-one"/><div className="about-hero-orbit about-hero-orbit-two"/><div className="about-hero-orbit about-hero-orbit-three"/><div className="about-hero-disc"><span>You.</span><small>Always at the centre.</small></div><i className="about-hero-point about-hero-point-one"/><i className="about-hero-point about-hero-point-two"/><i className="about-hero-point about-hero-point-three"/></div>
      <nav className="about-quick-nav" aria-label="About page sections"><a href="#our-story"><span>01</span>Our Story<Icon kind="diagonal"/></a><a href="#vision-and-mission"><span>02</span>Our Vision &amp; Mission<Icon kind="diagonal"/></a><a href="/meet-our-team"><span>03</span>Meet Our Team<Icon kind="diagonal"/></a><a href="/our-cute-moments"><span>04</span>Our Cute Moments<Icon kind="diagonal"/></a></nav>
    </section>
    <section className="about-story" id="our-story" aria-labelledby="story-title">
      <div className="about-story-intro"><p className="about-eyebrow">01 / Our story</p><h2 id="story-title">It began with<br/>a little <em>understanding.</em></h2><div className="about-story-decoration" aria-hidden="true"><span/><span/><span/><i/></div></div>
      <div className="about-story-prose"><blockquote>“My lived experience is part of why I started Nik Supports.”<cite>— Nikoo Jalilvand Fard, Founder</cite></blockquote><p>Nik Supports began with a belief that people deserve to feel heard, understood and involved in the support that shapes their lives. Nikoo’s lived experience, studies in Psychology and International Studies, and work in disability, mental health and behaviour support inform this approach.</p><p>Sometimes the most important thing is making a phone call together. Sometimes it’s finding an interest you can share, or taking the time to get comfortable with someone new. Those small moments matter.</p><p>We bring professional knowledge and practical support into the conversation. You bring the knowledge of what it’s like to live your life. Together, we look for a way forward that feels right for you.</p><a href="/meet-our-team#nikoo" className="about-text-link">Meet our founder <Icon kind="diagonal"/></a></div>
    </section>
    <section className="about-purpose" id="vision-and-mission" aria-labelledby="purpose-title"><div className="about-purpose-head"><p className="about-eyebrow">02 / Our vision &amp; mission</p><h2 id="purpose-title">A life that feels<br/><em>like your own.</em></h2></div><div className="about-purpose-pair"><article className="about-vision"><span>Our vision</span><h3>A world with more room<br/>for <em>every person.</em></h3><p>Where people with disability are heard, respected and supported to pursue the things that matter to them, with a sense of belonging and the freedom to make their own choices.</p></article><article className="about-mission"><span>Our mission</span><h3>Support that fits<br/><em>the person.</em></h3><p>To work alongside people and their chosen support networks, bringing together practical assistance, professional knowledge and lived experience with patience, respect and clarity.</p></article></div></section>
    <section className="about-principles" aria-labelledby="principles-title"><div className="about-principles-heading"><p className="about-eyebrow">What this looks like</p><h2 id="principles-title">The little things<br/>are the <em>big things.</em></h2><p>Our approach, in everyday practice.</p></div><div className="about-principles-list">{principles.map(p=><article key={p.number}><span>{p.number}</span><div><h3>{p.title}</h3><p>{p.text}</p></div></article>)}</div></section>
    <section className="about-team-section" aria-labelledby="about-team-title"><div><p className="about-eyebrow">03 / Meet our team</p><h2 id="about-team-title">Different people.<br/><em>The same care.</em></h2><p>Get to know the people behind Nik Supports, including our external legal consultant.</p><a href="/meet-our-team" className="primary">Meet Our Team <Icon kind="diagonal"/></a></div><div className="about-team-names">{members.map(member=><a href={'/meet-our-team#'+member.id} key={member.id}><span className={'about-team-initial team-orb-'+member.colour}>{member.initials}</span><span><strong>{member.name}</strong><small>{member.role}</small></span><Icon kind="diagonal"/></a>)}</div></section>
    <section className="about-close"><p className="about-eyebrow">At your pace</p><h2>Let’s start where<br/><em>you are.</em></h2><a href="/#start-a-conversation" className="primary">Ask about support <Icon kind="diagonal"/></a></section>
  </main>;
}

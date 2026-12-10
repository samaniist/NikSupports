import { serviceGroups, servicePath } from './our-services/service-data';
import { guideSections } from './getting-started/guide-data';

/** Live destinations are centralised so new pages can be connected without changing the menu. */
export const siteLinks = {
  home: '/',
  about: '/about-us',
  team: '/meet-our-team',
  nikoo: '/meet-nikoo',
  areas: '/service-areas',
  moments: '/our-cute-moments',
  resources: '/resources',
  services: '/our-services',
  gettingStarted: '/getting-started',
  contact: '/contact',
  referral: '/make-a-referral',
  feedback: '/feedback-and-complaints',
  privacy: '/privacy',
  accessibility: '/accessibility',
} as const;

export type NavigationLink = { label: string; href?: string };
type NavigationSection = { title?: string; links: NavigationLink[] };
type NavigationItem = { id: string; label: string; href: string } | { id: string; label: string; description: string; sections: NavigationSection[] };

export const primaryNavigation: NavigationItem[] = [
  {id: 'home', label: 'Home', href: siteLinks.home},
  {id: 'about', label: 'About Us', description: 'Get to know the people and purpose behind Nik Supports.', sections: [
    {links: [{label: 'About Nik Supports', href: siteLinks.about}, {label: 'Our Story', href: siteLinks.about + '#our-story'}, {label: 'Our Vision & Mission', href: siteLinks.about + '#vision-and-mission'}, {label: 'Meet Nikoo', href: siteLinks.nikoo}, {label: 'Meet Our Team', href: siteLinks.team}, {label: 'Our Cute Moments', href: siteLinks.moments}]},
  ]},
  {id: 'services', label: 'Our Services', description: 'Find support that fits your life, your needs and your goals.', sections: [
    ...serviceGroups.map((group,index)=>({title: group.title, links: [...(index===0 ? [{label: 'All Services', href: siteLinks.services}] : []), ...group.items.map(item=>({label:item.title,href:servicePath(item.id)}))]})),
  ]},
  {id: 'getting-started', label: 'Getting Started', description: 'You don’t need to have everything worked out before you reach out.', sections: [
    {title: 'Your first steps', links: [{label:'Getting Started',href:siteLinks.gettingStarted},{label:'Service Areas & Availability',href:siteLinks.areas},...guideSections.slice(0,4).map(s=>({label:s.label,href:siteLinks.gettingStarted+'#'+s.id}))]},
    {title: 'A little clarity', links: guideSections.slice(4).map(s=>({label:s.label,href:siteLinks.gettingStarted+'#'+s.id}))},
  ]},
  {id: 'resources', label: 'Resources', description: 'Practical tools for communication and everyday life.', sections: [
    {links: [{label: 'Free Resources', href: siteLinks.resources}, {label: 'Communication & Emotion Cards', href: siteLinks.resources + '#communication-cards'}]},
  ]},
  {id: 'contact', label: 'Contact Us', description: 'Connect in the way that feels comfortable for you.', sections: [
    {links: [{label: 'Contact Us', href: siteLinks.contact}, {label: 'Feedback & Complaints', href: siteLinks.feedback}, {label: 'Privacy',href:siteLinks.privacy}, {label: 'Accessibility',href:siteLinks.accessibility}]},
  ]},
];

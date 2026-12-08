/** Navigation targets point to live content. New page routes can replace these anchors as they are published. */
export const siteLinks = {
  home: '/',
  team: '/meet-our-team',
  services: '/#support-in-practice',
  gettingStarted: '/#before-hello',
  contact: '/#start-a-conversation',
  referral: '/#start-a-conversation',
  feedback: '/#feedback-complaints',
  privacy: '/#privacy',
  accessibility: '/#accessibility',
} as const;

export const primaryNavigation = [
  {label: 'Home', href: siteLinks.home},
  {label: 'About Us', links: [{label: 'Meet Our Team', href: siteLinks.team}]},
  {label: 'Our Services', href: siteLinks.services},
  {label: 'Getting Started', href: siteLinks.gettingStarted},
  {label: 'Contact Us', href: siteLinks.contact},
] as const;

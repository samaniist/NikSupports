/** Live destinations are centralised so new pages can be connected without changing the menu. */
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

export type NavigationLink = { label: string; href?: string };
type NavigationSection = { title?: string; links: NavigationLink[] };
type NavigationItem = { id: string; label: string; href: string } | { id: string; label: string; description: string; sections: NavigationSection[] };

export const primaryNavigation: NavigationItem[] = [
  {id: 'home', label: 'Home', href: siteLinks.home},
  {id: 'about', label: 'About Us', description: 'Get to know the people and purpose behind Nik Supports.', sections: [
    {links: [{label: 'Our Story'}, {label: 'Our Vision & Mission'}, {label: 'Meet Our Team', href: siteLinks.team}, {label: 'Our Cute Moments'}]},
  ]},
  {id: 'services', label: 'Our Services', description: 'Find support that fits your life, your needs and your goals.', sections: [
    {title: 'Explore our support', links: [{label: 'All Services', href: siteLinks.services}, {label: 'Positive Behaviour Support'}, {label: 'Support Coordination & Specialist Support Coordination — Level 3'}, {label: 'Psychosocial Recovery Coaching'}]},
    {title: 'Therapy & allied health', links: [{label: 'Therapy Assistance & Allied Health Assistance'}, {label: 'Occupational Therapy'}, {label: 'Speech Pathology'}, {label: 'Social Work'}, {label: 'Key Worker Support'}]},
    {title: 'Everyday life & community', links: [{label: 'Support Workers & Daily Living Support'}, {label: 'Social & Community Participation'}, {label: 'Habit Coaching & Everyday Skills'}, {label: 'Day Programs, Groups & Activities'}, {label: 'Cleaning & Gardening'}, {label: 'Life Transitions, Study & Employment Support'}]},
  ]},
  {id: 'getting-started', label: 'Getting Started', description: 'You don’t need to have everything worked out before you reach out.', sections: [
    {title: 'Your first steps', links: [{label: 'Your First Conversation', href: siteLinks.gettingStarted}, {label: 'Where We Work'}, {label: 'Assessments & Supporting Reports'}, {label: 'Help Applying for the NDIS'}]},
    {title: 'A little clarity', links: [{label: 'Costs & Service Agreements'}, {label: 'Your Rights & Choices'}, {label: 'Frequently Asked Questions', href: siteLinks.gettingStarted}]},
  ]},
  {id: 'resources', label: 'Resources', description: 'Practical tools for communication and everyday life.', sections: [
    {links: [{label: 'Free Resources'}, {label: 'Communication & Emotion Cards'}]},
  ]},
  {id: 'contact', label: 'Contact Us', description: 'Connect in the way that feels comfortable for you.', sections: [
    {links: [{label: 'Contact Us', href: siteLinks.contact}, {label: 'Feedback & Complaints'}, {label: 'Privacy'}, {label: 'Accessibility'}]},
  ]},
];

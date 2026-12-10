import Icon from './ui-icon';
import { siteLinks } from './site-navigation';
import { servicePath } from './our-services/service-data';

const supportLinks = [
  {label:'Positive Behaviour Support', id:'positive-behaviour-support'},
  {label:'Support Coordination', id:'support-coordination'},
  {label:'Psychosocial Recovery Coaching', id:'psychosocial-recovery-coaching'},
];

export default function Footer() {
  return (
    <footer className="site-footer nik-footer" id="site-footer">
      <div className="nik-footer-main">
        <div className="nik-footer-brand">
          <a href={siteLinks.home} aria-label="Nik Supports home">
            <img className="brand-logo" src="/nik-supports-sage-logo.png" alt="Nik Supports" width={1254} height={1254}/>
          </a>
          <p>Space to be yourself.<br/>Support to move forward.</p>
          <span>Disability &amp; NDIS support in Melbourne and online.</span>
        </div>
        <nav aria-label="Footer navigation" className="nik-footer-links">
          <h2>Explore</h2>
          <a href={siteLinks.home}>Home</a>
          <a href={siteLinks.about}>About Us</a>
          <a href={siteLinks.nikoo}>Meet Nikoo</a>
          <a href={siteLinks.team}>Meet Our Team</a>
          <a href={siteLinks.moments}>Our Cute Moments</a>
          <a href={siteLinks.resources}>Free Resources</a>
          <a href={siteLinks.services}>Our Services</a>
          <a href={siteLinks.areas}>Service Areas &amp; Availability</a>
          <a href={siteLinks.gettingStarted}>Getting Started &amp; FAQs</a>
          <a href={siteLinks.contact}>Contact Us</a>
          <a href={siteLinks.referral}>Make a Referral <Icon kind="diagonal"/></a>
        </nav>
        <nav aria-label="Support services" className="nik-footer-links">
          <h2>Our support</h2>
          {supportLinks.map(service => <a key={service.id} href={servicePath(service.id)}>{service.label}</a>)}
          <a href={siteLinks.contact}>Ask about other supports <Icon kind="diagonal"/></a>
        </nav>
        <div className="nik-footer-links nik-footer-contact">
          <h2>Get in touch</h2>
          <a href="mailto:admin@niksupports.com">admin@niksupports.com</a>
          <a href="tel:+61454780480">0454 780 480</a>
          <p>Melbourne, Victoria<br/>In person &amp; online</p>
          <span>English &amp; Farsi (Persian)</span>
        </div>
      </div>

      <div className="nik-footer-policies">
        <details id="feedback-complaints">
          <summary>Feedback &amp; Complaints</summary>
          <p><a href={siteLinks.feedback}>Visit Feedback &amp; Complaints <Icon kind="diagonal"/></a></p>
          <p>You can tell us what worked, what felt uncomfortable or what you would like us to do differently. You can email us, tell a team member you trust, or contact the independent NDIS Quality and Safeguards Commission.</p>
          <p><a href="mailto:admin@niksupports.com?subject=Feedback%20or%20complaint">Contact Nik Supports</a> · <a href="https://www.ndiscommission.gov.au/complaints/report" target="_blank" rel="noopener noreferrer">Independent complaints service <Icon kind="diagonal"/></a></p>
        </details>
        <details id="privacy">
          <summary>Privacy</summary>
          <p><a href={siteLinks.privacy}>Read website privacy <Icon kind="diagonal"/></a></p>
          <p>Online enquiries are delivered by email to Nik Supports and its website administrator. Please avoid sending sensitive health details or documents through the website. Ask Nik Supports about its privacy practices before sharing such information.</p>
        </details>
        <details id="accessibility">
          <summary>Accessibility</summary>
          <p><a href={siteLinks.accessibility}>Accessibility information <Icon kind="diagonal"/></a></p>
          <p>Use the Reduce motion control on the home page to turn off scroll-driven scenes. Navigate with a keyboard, contact us by email or phone, and let us know how you would prefer to communicate.</p>
        </details>
      </div>

      <div className="nik-footer-values">
        <div className="nik-footer-country">
          <h2>Acknowledgement of Country</h2>
          <p>Nik Supports acknowledges the Traditional Owners and Custodians of the lands on which we live and work. We recognise their continuing connection to Country, waters, culture and community, and pay our respects to Elders past and present.</p>
        </div>
        <div className="nik-footer-inclusion">
          <h2>Everyone is welcome.</h2>
          <p>We welcome LGBTQIA+ communities, neurodivergent people, and people of all cultures, faiths, abilities and backgrounds. We respect your identity, pronouns, choices and the people who matter to you.</p>
        </div>
        <div className="nik-footer-recognition">
          <img className="nik-footer-flag-strip" src="/nik-inclusive-flags.svg" width={442} height={130} alt="Australian Aboriginal flag, Torres Strait Islander flag and Intersex-Inclusive Pride flag"/>
        </div>
      </div>

      <div className="footer-base nik-footer-base">
        <span>© 2026 Nik Supports</span>
        <a href="#main">Back to the beginning <Icon kind="up"/></a>
        <a className="studio-credit" href="https://nexlytic.de" target="_blank" rel="noopener noreferrer" aria-label="Design, development and marketing by Nexlytic, Saman Pouryaghma (opens in a new tab)">
          <span className="studio-credit-text"><span className="studio-credit-eyebrow">Design, Development &amp; Marketing</span><span className="studio-credit-brand">by <strong>nexlytic.de</strong> <Icon kind="diagonal"/></span></span>
          <span className="studio-credit-divider" aria-hidden="true"/>
          <span className="studio-signature" aria-hidden="true">Saman Pouryaghma</span>
        </a>
      </div>
    </footer>
  );
}

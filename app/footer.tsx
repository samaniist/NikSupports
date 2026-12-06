import Icon from './ui-icon';

const supportLinks = [
  'Positive Behaviour Support',
  'Support Coordination',
  'Psychosocial Recovery Coaching',
];

export default function Footer() {
  return (
    <footer className="site-footer nik-footer" id="site-footer">
      <div className="nik-footer-main">
        <div className="nik-footer-brand">
          <a href="#main" aria-label="Nik Supports home">
            <img className="brand-logo" src="/nik-supports-sage-logo.png" alt="Nik Supports" width={1254} height={1254}/>
          </a>
          <p>Space to be yourself.<br/>Support to move forward.</p>
          <span>Disability &amp; NDIS support in Melbourne and online.</span>
        </div>
        <nav aria-label="Footer navigation" className="nik-footer-links">
          <h2>Explore</h2>
          <a href="#main">Home</a>
          <a href="#support-in-practice">Our Services</a>
          <a href="#before-hello">Getting Started &amp; FAQs</a>
          <a href="#start-a-conversation">Contact Us</a>
          <a href="#start-a-conversation">Make a Referral <Icon kind="diagonal"/></a>
        </nav>
        <nav aria-label="Support services" className="nik-footer-links">
          <h2>Our support</h2>
          {supportLinks.map(service => <a key={service} href="#support-in-practice">{service}</a>)}
          <a href="#start-a-conversation">Ask about other supports <Icon kind="diagonal"/></a>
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
          <p>You can tell us what worked, what felt uncomfortable or what you would like us to do differently. You can email us, tell a team member you trust, or contact the independent NDIS Quality and Safeguards Commission.</p>
          <p><a href="mailto:admin@niksupports.com?subject=Feedback%20or%20complaint">Contact Nik Supports</a> · <a href="https://www.ndiscommission.gov.au/complaints/report" target="_blank" rel="noopener noreferrer">Independent complaints service <Icon kind="diagonal"/></a></p>
        </details>
        <details id="privacy">
          <summary>Privacy</summary>
          <p>This website prepares an email on your device. It does not submit your details to the website. If you send the draft, your email service handles delivery. Ask Nik Supports about its privacy practices before sharing sensitive details.</p>
        </details>
        <details id="accessibility">
          <summary>Accessibility</summary>
          <p>Use the Reduce motion control at the top of the page to turn off scroll-driven scenes. Navigate with a keyboard, contact us by email or phone, and let us know how you would prefer to communicate.</p>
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
        <div className="nik-footer-recognition" aria-label="Recognition of First Nations and LGBTQIA+ communities">
          <div className="nik-footer-mark">
            <svg className="nik-footer-flag" viewBox="0 0 90 60" role="img" aria-label="Australian Aboriginal flag">
              <path fill="#000" d="M0 0h90v30H0z"/>
              <path fill="#e31b23" d="M0 30h90v30H0z"/>
              <circle cx="45" cy="30" r="15" fill="#ffcd00"/>
            </svg>
            <span>Aboriginal peoples</span>
          </div>
          <div className="nik-footer-mark">
            <a className="nik-footer-islander" href="https://tsirc.qld.gov.au/about-us/our-region/torres-strait-islander-flag/" target="_blank" rel="noopener noreferrer" aria-label="Learn about the Torres Strait Islander flag"><span>Torres Strait<br/>Islander</span></a>
            <span>Torres Strait Islander peoples</span>
          </div>
          <div className="nik-footer-mark">
            <svg className="nik-footer-flag" viewBox="0 0 90 60" role="img" aria-label="Rainbow Pride flag">
              <path fill="#e40303" d="M0 0h90v10H0z"/><path fill="#ff8c00" d="M0 10h90v10H0z"/><path fill="#ffed00" d="M0 20h90v10H0z"/>
              <path fill="#008026" d="M0 30h90v10H0z"/><path fill="#004dff" d="M0 40h90v10H0z"/><path fill="#750787" d="M0 50h90v10H0z"/>
            </svg>
            <span>LGBTQIA+ communities</span>
          </div>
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

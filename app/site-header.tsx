'use client';

import { useEffect, useRef, useState } from 'react';
import { primaryNavigation, siteLinks } from './site-navigation';
import Icon from './ui-icon';

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const header = root.current;
    const compact = () => {
      const value = String(window.scrollY > 60);
      if (header && header.dataset.compact !== value) header.dataset.compact = value;
    };
    compact();
    window.addEventListener('scroll', compact, {passive:true});
    return () => window.removeEventListener('scroll', compact);
  }, []);
  function close() { setMobileOpen(false); setExpanded(null); }

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setMobileOpen(false); setExpanded(null);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && (mobileOpen || expanded)) {
        setMobileOpen(false); setExpanded(null);
        if (mobileOpen) toggle.current?.focus();
        else root.current?.querySelector<HTMLButtonElement>('.site-nav-link[aria-expanded=true]')?.focus();
      }
    }
    const breakpoint = window.matchMedia('(max-width: 1260px)');
    function onResize() { setMobileOpen(false); setExpanded(null); }
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    breakpoint.addEventListener('change', onResize);
    window.addEventListener('popstate', onResize);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
      breakpoint.removeEventListener('change', onResize);
      window.removeEventListener('popstate', onResize);
    };
  }, [mobileOpen, expanded]);

  return <header className="site-header" ref={root}>
    <a className="brand" href={siteLinks.home} aria-label="Nik Supports home" onClick={close}><span className="brand-symbol"><img className="brand-logo" src="/nik-supports-sage-logo.png" alt="Nik Supports" width={1254} height={1254}/></span><span className="brand-name">Nik Supports</span></a>
    <button ref={toggle} className="site-menu-toggle" type="button" aria-expanded={mobileOpen} aria-controls="site-primary-nav" onClick={() => { setMobileOpen(!mobileOpen); setExpanded(null); }}><span>{mobileOpen ? 'Close' : 'Menu'}</span><span className="site-menu-lines" aria-hidden="true"><i/><i/></span></button>
    <nav aria-label="Main navigation" id="site-primary-nav" className="site-primary-nav" data-open={mobileOpen}>
      {primaryNavigation.map(item => 'sections' in item ? <div className="site-nav-group" key={item.id}>
        <button type="button" className="site-nav-link" aria-expanded={expanded === item.id} aria-controls={'site-panel-' + item.id} onClick={() => setExpanded(expanded === item.id ? null : item.id)}>{item.label}<svg viewBox="0 0 16 16" aria-hidden="true" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5"/></svg></button>
        <div id={'site-panel-' + item.id} className="site-subnav" data-columns={item.sections.length} hidden={expanded !== item.id}>
          <div className="site-subnav-intro"><span>{item.label}</span><p>{item.description}</p></div>
          <div className="site-subnav-sections">{item.sections.map((section, index) => <div className="site-subnav-section" key={index}>
            {section.title && <h2>{section.title}</h2>}
            <ul>{section.links.map(link => <li key={link.label}>{link.href ? <a href={link.href} onClick={close}>{link.label}<Icon kind="diagonal"/></a> : <span className="site-nav-pending" aria-disabled="true">{link.label}</span>}</li>)}</ul>
          </div>)}</div>
        </div>
      </div> : <a className="site-nav-link" key={item.id} href={item.href} onClick={close}>{item.label}</a>)}
    </nav>
    <a className="site-referral" href={siteLinks.referral} onClick={close}>Make a Referral <span><Icon kind="diagonal"/></span></a>
  </header>;
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { primaryNavigation, siteLinks } from './site-navigation';
import Icon from './ui-icon';

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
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
    const breakpoint = window.matchMedia('(max-width: 1100px)');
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
    <a className="brand" href={siteLinks.home} aria-label="Nik Supports home" onClick={close}><img className="brand-logo" src="/nik-supports-sage-logo.png" alt="Nik Supports" width={1254} height={1254}/></a>
    <button ref={toggle} className="site-menu-toggle" type="button" aria-expanded={mobileOpen} aria-controls="site-primary-nav" onClick={() => { setMobileOpen(!mobileOpen); setExpanded(null); }}><span>{mobileOpen ? 'Close' : 'Menu'}</span><span className="site-menu-lines" aria-hidden="true"><i/><i/></span></button>
    <nav aria-label="Main navigation" id="site-primary-nav" className="site-primary-nav" data-open={mobileOpen}>
      {primaryNavigation.map(item => 'links' in item ? <div className="site-nav-group" key={item.label}>
        <button type="button" className="site-nav-link" aria-expanded={expanded === item.label} aria-controls="about-nav-panel" onClick={() => setExpanded(expanded === item.label ? null : item.label)}>{item.label}<svg viewBox="0 0 16 16" aria-hidden="true" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5"/></svg></button>
        <div id="about-nav-panel" className="site-subnav" hidden={expanded !== item.label}>{item.links.map(link => <a key={link.href} href={link.href} onClick={close}>{link.label}<Icon kind="diagonal"/></a>)}</div>
      </div> : <a className="site-nav-link" key={item.label} href={item.href} onClick={close}>{item.label}</a>)}
    </nav>
    <a className="site-referral" href={siteLinks.referral} onClick={close}>Make a Referral <span><Icon kind="diagonal"/></span></a>
  </header>;
}

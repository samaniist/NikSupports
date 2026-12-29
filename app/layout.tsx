import type { Metadata } from 'next';
import './globals.css';
import './home-refresh.css';
import SiteHeader from './site-header';
import Footer from './footer';
import VisitSource from './visit-source';
export const metadata: Metadata = { title: 'Nik Supports — At your pace.', description: 'Thoughtful behaviour support, coordination and psychosocial recovery. We take the time to understand you.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body><VisitSource/><a className="skip" href="#main">Skip to content</a><SiteHeader/>{children}<Footer/></body></html>; }

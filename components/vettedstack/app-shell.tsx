import Link from 'next/link'
import { ArrowUpRight, BadgeCheck, Layers3 } from 'lucide-react'

const links = [
  { href: '/', number: '1', label: 'Calibration' },
  { href: '/jobs', number: '2', label: 'Job matches' },
  { href: '/sprint', number: '3', label: 'Skill sprint' },
  { href: '/apply', number: '4', label: 'Application studio' },
]

export function AppShell({ children, active }: { children: React.ReactNode; active: string }) {
  return <div className="vetted-shell min-h-screen">
    <header className="site-header"><div className="site-header-inner">
      <Link href="/" className="brand-lockup" aria-label="VettedStack home"><span className="brand-mark"><Layers3 size={17} /></span><span>vetted<span className="brand-accent">stack</span></span></Link>
      <nav className="primary-nav" aria-label="Main navigation">{links.map((item) => <Link key={item.href} href={item.href} aria-current={active === item.href || (active === '/onboarding' && item.href === '/') ? 'page' : undefined} className={`top-nav-link ${active === item.href || (active === '/onboarding' && item.href === '/') ? 'top-nav-link-active' : ''}`}><span>{item.number}.</span>{item.label}</Link>)}</nav>
      <Link href="/" className="profile-link"><span className="avatar-chip">AM</span><span className="profile-label">Profile</span><ArrowUpRight size={13} /></Link>
    </div><nav className="mobile-nav" aria-label="Main navigation">{links.map((item) => <Link key={item.href} href={item.href} className={`top-nav-link ${active === item.href ? 'top-nav-link-active' : ''}`}><span>{item.number}.</span>{item.label}</Link>)}</nav></header>
    <div className="site-content">{children}</div>
    <footer className="site-footer"><span><BadgeCheck size={13} /> Built on evidence, not guesswork</span><span className="footer-separator">·</span><Link href="/">Calibrate your profile</Link><span className="footer-separator">·</span><a href="mailto:hello@vettedstack.example">Questions? Get in touch</a></footer>
  </div>
}

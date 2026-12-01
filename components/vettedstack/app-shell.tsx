import Link from 'next/link'
import { ArrowUpRight, BadgeCheck, Bell, BriefcaseBusiness, CircleHelp, FileCheck2, Code2, Layers3, Sparkles, Target } from 'lucide-react'

const links = [
  { href: '/jobs', label: 'Job matches', icon: BriefcaseBusiness },
  { href: '/sprint', label: 'Proof-of-work sprint', icon: Code2 },
  { href: '/apply', label: 'Application studio', icon: FileCheck2 },
]

export function AppShell({ children, active }: { children: React.ReactNode; active: string }) {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#09090b]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8">
          <Link href="/jobs" className="flex items-center gap-3" aria-label="VettedStack home">
            <span className="brand-mark"><Layers3 size={19} strokeWidth={2.2} /></span>
            <span className="text-[17px] font-semibold tracking-[-0.04em]">vetted<span className="text-indigo-400">stack</span></span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {links.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className={`top-nav-link ${active === href ? 'top-nav-link-active' : ''}`}>
                <Icon size={15} strokeWidth={1.8} />{label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/onboarding" className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300 transition hover:border-indigo-400/40 sm:flex">
              <Target size={14} className="text-indigo-300" /> Profile 82% <ArrowUpRight size={13} className="text-zinc-500" />
            </Link>
            <details className="group relative">
              <summary className="icon-button cursor-pointer list-none [&::-webkit-details-marker]:hidden" aria-label="Notifications">
                <Bell size={17} />
              </summary>
              <div role="status" className="absolute right-0 top-[calc(100%+0.75rem)] z-30 w-64 rounded-xl border border-white/10 bg-[#121216] p-4 shadow-2xl">
                <p className="text-sm font-medium text-zinc-100">You&apos;re all caught up</p>
                <p className="mt-1 text-xs leading-5 text-zinc-400">New job matches and profile updates will appear here.</p>
              </div>
            </details>
            <div className="avatar-chip" aria-label="Profile for Alex Morgan">AM</div>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-white/[0.06] px-4 py-2 md:hidden" aria-label="Mobile navigation">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`top-nav-link whitespace-nowrap ${active === href ? 'top-nav-link-active' : ''}`}>
              <Icon size={15} />{label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-[1440px] px-5 pb-16 pt-8 sm:px-8 sm:pt-10">{children}</main>
      <footer className="border-t border-white/[0.06] px-5 py-5 text-center text-xs text-zinc-600">
        <span className="inline-flex items-center gap-1.5"><BadgeCheck size={13} className="text-emerald-500" /> Built on evidence, not guesswork</span>
        <span className="mx-2 text-zinc-700">·</span><Link href="/onboarding" className="hover:text-zinc-300">Tune your profile</Link>
        <span className="mx-2 text-zinc-700">·</span><a href="mailto:hello@vettedstack.example" className="inline-flex items-center gap-1 hover:text-zinc-300">Help <CircleHelp size={12} /></a>
      </footer>
    </div>
  )
}

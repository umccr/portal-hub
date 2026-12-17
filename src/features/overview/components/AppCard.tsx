import { ArrowUpRight } from 'lucide-react';
import type { PortalApp } from '../data/portal-apps';

/**
 * A portal app as a card. The whole card is one plain `<a href>`, not a router `Link`: the target
 * is a different app on this origin, so the browser must load it rather than this app route to it.
 */
export function AppCard({ app }: { app: PortalApp }) {
  const Icon = app.icon;

  return (
    <a
      href={app.href}
      className='group bg-card flex h-full items-start gap-4 rounded-xl border border-slate-200 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/40 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-[#2d3540] dark:hover:border-[#137fec]/50 dark:hover:bg-[#1e252e] dark:focus-visible:ring-offset-[#101922]'
    >
      <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-[#137fec]/10 dark:text-[#137fec]'>
        <Icon aria-hidden='true' className='h-5 w-5' />
      </span>
      <span className='min-w-0 flex-1'>
        <span className='flex items-center gap-1 text-sm font-semibold text-slate-900 dark:text-white'>
          {app.name}
          <ArrowUpRight
            aria-hidden='true'
            className='h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-[#9dabb9]'
          />
        </span>
        <span className='text-muted-foreground mt-1 block text-xs leading-relaxed'>
          {app.description}
        </span>
      </span>
    </a>
  );
}

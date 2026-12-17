import { useMemo } from 'react';
import { LayoutGrid } from 'lucide-react';
import { useAuthContext } from '@/context/auth-context';
import { useAppShellHeader } from '@/context/app-shell-context';
import { LimsAtAGlance } from '@/features/lims-stats/components/LimsAtAGlance';
import { AppCard } from '../components/AppCard';
import { PORTAL_APPS } from '../data/portal-apps';

const APPS_HEADING_ID = 'portal-apps';

export function OverviewPage() {
  const { user } = useAuthContext();

  const headerConfig = useMemo(
    () => ({
      mode: 'main' as const,
      title: 'Overview',
      icon: <LayoutGrid className='h-6 w-6' />,
    }),
    []
  );

  useAppShellHeader(headerConfig);

  return (
    <div className='space-y-8 px-6 py-6'>
      <header>
        <h2 className='text-lg font-semibold text-slate-900 dark:text-white'>
          Welcome{user?.name ? `, ${user.name}` : ''}
        </h2>
        <p className='text-muted-foreground mt-1 max-w-3xl text-sm leading-relaxed'>
          The CCGCM portal: open an app below, or check recent LIMS activity at a glance.
        </p>
      </header>

      <section aria-labelledby={APPS_HEADING_ID}>
        <h3
          id={APPS_HEADING_ID}
          className='mb-3 text-base font-semibold text-slate-900 dark:text-white'
        >
          Apps
        </h3>
        <ul className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
          {PORTAL_APPS.map((app) => (
            <li key={app.id}>
              <AppCard app={app} />
            </li>
          ))}
        </ul>
      </section>

      <LimsAtAGlance />
    </div>
  );
}

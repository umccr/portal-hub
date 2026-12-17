import { FlaskConical } from 'lucide-react';
import { ApiErrorState } from '@/components/ui/ApiErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useLimsStats } from '../hooks/useLimsStats';
import type { LimsStats } from '../types';
import { CategoryBarChart } from './CategoryBarChart';
import { KpiTiles } from './KpiTiles';
import { MonthlyWorkflowChart } from './MonthlyWorkflowChart';
import { RecentRunsTable, TopProjectsTable } from './SummaryTables';

const HEADING_ID = 'lims-at-a-glance';

/** The Overview's LIMS summary: KPI tiles, three charts and two tables. */
export function LimsAtAGlance() {
  const { data, error, isPending, isError, refetch } = useLimsStats();

  return (
    <section aria-labelledby={HEADING_ID}>
      <div className='mb-3 flex flex-wrap items-center gap-x-3 gap-y-1'>
        <h3 id={HEADING_ID} className='text-base font-semibold text-slate-900 dark:text-white'>
          LIMS at a glance
        </h3>
        <span className='text-caption inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'>
          <FlaskConical aria-hidden='true' className='h-3 w-3' />
          Mock data
        </span>
        <p className='text-muted-foreground w-full text-xs'>
          Synthetic data; will be replaced by the warehouse API.
        </p>
      </div>

      {isPending ? (
        <LimsStatsSkeleton />
      ) : isError ? (
        <ApiErrorState
          title='Could not load LIMS stats'
          error={error}
          onRetry={() => void refetch()}
        />
      ) : (
        <LimsStatsView stats={data} />
      )}
    </section>
  );
}

export function LimsStatsView({ stats }: { stats: LimsStats }) {
  return (
    <div className='space-y-4'>
      <KpiTiles kpis={stats.kpis} previousMonthEnd={stats.previousMonthEnd} />

      <MonthlyWorkflowChart monthly={stats.monthly} workflows={stats.workflows} />

      <div className='grid gap-4 lg:grid-cols-2'>
        <CategoryBarChart
          title='Libraries by type'
          description='All libraries, largest first'
          categoryLabel='Type'
          data={stats.byType}
        />
        <CategoryBarChart
          title='Libraries by quality'
          description='All libraries, best first'
          categoryLabel='Quality'
          data={stats.byQuality}
        />
      </div>

      <div className='grid gap-4 xl:grid-cols-2'>
        <TopProjectsTable projects={stats.topProjects} />
        <RecentRunsTable runs={stats.recentRuns} />
      </div>
    </div>
  );
}

function LimsStatsSkeleton() {
  return (
    <div className='space-y-4' aria-busy='true' aria-label='Loading LIMS stats'>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5'>
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className='h-[94px] rounded-xl' />
        ))}
      </div>
      <Skeleton className='h-[372px] rounded-xl' />
      <div className='grid gap-4 lg:grid-cols-2'>
        <Skeleton className='h-[290px] rounded-xl' />
        <Skeleton className='h-[226px] rounded-xl' />
      </div>
      <div className='grid gap-4 xl:grid-cols-2'>
        <Skeleton className='h-60 rounded-xl' />
        <Skeleton className='h-60 rounded-xl' />
      </div>
    </div>
  );
}

import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import type { LimsKpi } from '../types';
import { formatChangePercent, formatCount, formatDayMonth, formatSignedCount } from './format';

interface KpiTilesProps {
  kpis: readonly LimsKpi[];
  /** `YYYY-MM-DD` each change is measured from. */
  previousMonthEnd: string;
}

/** A row of stat tiles: a total, and its change since the end of last month. */
export function KpiTiles({ kpis, previousMonthEnd }: KpiTilesProps) {
  const since = `since ${formatDayMonth(previousMonthEnd)}`;

  return (
    <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5'>
      {kpis.map((kpi) => (
        <li
          key={kpi.key}
          className='bg-card rounded-xl border border-slate-200 px-4 py-3.5 dark:border-[#2d3540]'
        >
          <p className='text-muted-foreground text-xs font-medium'>{kpi.label}</p>
          {/* Proportional figures: a standalone number reads tighter than with tabular digits. */}
          <p className='mt-1 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white'>
            {formatCount(kpi.total)}
          </p>
          <KpiDelta total={kpi.total} previousTotal={kpi.previousTotal} since={since} />
        </li>
      ))}
    </ul>
  );
}

function KpiDelta({
  total,
  previousTotal,
  since,
}: {
  total: number;
  previousTotal: number;
  since: string;
}) {
  const change = total - previousTotal;

  if (change === 0) {
    return (
      <p className='text-muted-foreground mt-1 flex items-center gap-1 text-xs'>
        <Minus aria-hidden='true' className='h-3.5 w-3.5 shrink-0' />
        No change {since}
      </p>
    );
  }

  // Direction is carried by the icon and the sign as well as the colour.
  const Icon = change > 0 ? TrendingUp : TrendingDown;
  const percent = formatChangePercent(change, previousTotal);
  return (
    <p className='text-muted-foreground mt-1 flex flex-wrap items-center gap-x-1 text-xs'>
      <span
        className='inline-flex items-center gap-1 font-medium tabular-nums'
        style={{ color: change > 0 ? 'var(--viz-delta-up)' : 'var(--viz-delta-down)' }}
      >
        <Icon aria-hidden='true' className='h-3.5 w-3.5 shrink-0' />
        {formatSignedCount(change)}
        {percent && ` (${percent})`}
      </span>
      <span>{since}</span>
    </p>
  );
}

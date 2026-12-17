import type { TooltipContentProps } from 'recharts';
import { formatCount } from './format';

interface ChartTooltipProps extends Pick<
  TooltipContentProps<number, string>,
  'active' | 'payload' | 'label'
> {
  /** The heading, from the hovered category. */
  formatLabel?: (label: string) => string;
  /** Appends a total row (for stacked bars). */
  showTotal?: boolean;
}

/**
 * The hover readout: the value leads in strong ink, the series name follows in secondary ink, and a
 * short stroke of the series colour keys each row. Every value here is also in the table view.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  formatLabel,
  showTotal,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const heading = label === undefined ? '' : String(label);
  const entries = payload.filter((entry) => typeof entry.value === 'number');
  const total = entries.reduce((sum, entry) => sum + (entry.value as number), 0);

  return (
    <div className='min-w-36 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-[#2d3540] dark:bg-[#1e252e] dark:shadow-black/40'>
      {heading && (
        <p className='text-muted-foreground mb-1.5 font-medium'>
          {formatLabel ? formatLabel(heading) : heading}
        </p>
      )}
      <ul className='space-y-1'>
        {entries.map((entry) => (
          <li key={String(entry.dataKey ?? entry.name)} className='flex items-center gap-2'>
            <span
              aria-hidden='true'
              className='h-0.5 w-3 shrink-0 rounded-full'
              style={{ backgroundColor: entry.color ?? entry.fill }}
            />
            <span className='font-semibold text-slate-900 tabular-nums dark:text-white'>
              {formatCount(entry.value as number)}
            </span>
            <span className='text-muted-foreground'>{entry.name}</span>
          </li>
        ))}
      </ul>
      {showTotal && entries.length > 1 && (
        <p className='mt-1.5 flex items-center gap-2 border-t border-slate-100 pt-1.5 dark:border-[#2d3540]'>
          <span className='w-3 shrink-0' />
          <span className='font-semibold text-slate-900 tabular-nums dark:text-white'>
            {formatCount(total)}
          </span>
          <span className='text-muted-foreground'>total</span>
        </p>
      )}
    </div>
  );
}

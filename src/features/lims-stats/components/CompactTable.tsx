import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface CompactColumn<T> {
  key: string;
  header: string;
  /** Numbers right-align with aligned digits. */
  numeric?: boolean;
  /** Identifiers read better in monospace. */
  mono?: boolean;
  render: (row: T) => ReactNode;
}

interface CompactTableProps<T> {
  /** Read by screen readers; the visible heading is the card's. */
  caption: string;
  columns: readonly CompactColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  className?: string;
}

/** A small, dense, read-only table: the Overview's tables and every chart's table view. */
export function CompactTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  className,
}: CompactTableProps<T>) {
  return (
    <div className={cn('scrollbar-thin overflow-x-auto', className)}>
      <table className='w-full border-collapse text-[13px]'>
        <caption className='sr-only'>{caption}</caption>
        <thead>
          <tr className='border-b border-slate-200 dark:border-[#2d3540]'>
            {columns.map((column) => (
              <th
                key={column.key}
                scope='col'
                className={cn(
                  'text-caption text-muted-foreground px-2 py-2 font-semibold tracking-wide whitespace-nowrap uppercase first:pl-0 last:pr-0',
                  column.numeric ? 'text-right' : 'text-left'
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className='divide-y divide-slate-100 dark:divide-[#1e252e]'>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    'px-2 py-2 whitespace-nowrap text-slate-700 first:pl-0 last:pr-0 dark:text-slate-300',
                    column.numeric && 'text-right tabular-nums',
                    column.mono && 'font-mono text-xs'
                  )}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

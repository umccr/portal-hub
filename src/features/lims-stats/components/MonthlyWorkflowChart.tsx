import {
  Bar,
  BarChart,
  BarStack,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonthlyWorkflowCount } from '../types';
import { ChartCard } from './ChartCard';
import { ChartTooltip } from './ChartTooltip';
import { CompactTable, type CompactColumn } from './CompactTable';
import { AXIS_TICK, VIZ, workflowColor } from './chart-theme';
import { formatCount, formatMonthShort } from './format';

interface MonthlyWorkflowChartProps {
  monthly: readonly MonthlyWorkflowCount[];
  workflows: readonly string[];
}

type MonthlyDatum = Record<string, number | string> & { month: string; total: number };

/** Libraries sequenced per month, stacked by workflow. */
export function MonthlyWorkflowChart({ monthly, workflows }: MonthlyWorkflowChartProps) {
  const data: MonthlyDatum[] = monthly.map((m) => ({
    month: m.month,
    total: m.total,
    ...m.byWorkflow,
  }));
  const range =
    monthly.length > 0
      ? `${formatMonthShort(monthly[0].month)} – ${formatMonthShort(monthly[monthly.length - 1].month)}`
      : '';

  const columns: CompactColumn<MonthlyWorkflowCount>[] = [
    { key: 'month', header: 'Month', render: (m) => formatMonthShort(m.month) },
    ...workflows.map((workflow) => ({
      key: workflow,
      header: workflow,
      numeric: true,
      render: (m: MonthlyWorkflowCount) => formatCount(m.byWorkflow[workflow] ?? 0),
    })),
    { key: 'total', header: 'Total', numeric: true, render: (m) => formatCount(m.total) },
  ];

  return (
    <ChartCard
      title='Libraries sequenced per month'
      description={`By workflow, ${range}`}
      chart={
        <figure>
          <ul className='text-muted-foreground mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs'>
            {workflows.map((workflow) => (
              <li key={workflow} className='flex items-center gap-1.5'>
                <span
                  aria-hidden='true'
                  className='h-2.5 w-2.5 rounded-xs'
                  style={{ backgroundColor: workflowColor(workflow, workflows) }}
                />
                {workflow}
              </li>
            ))}
          </ul>
          {/* The height includes the x-axis band, so the card never scrolls inside itself. */}
          <div className='h-64'>
            <ResponsiveContainer width='100%' height='100%'>
              <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -8 }}>
                <CartesianGrid vertical={false} stroke={VIZ.grid} />
                <XAxis
                  dataKey='month'
                  tickFormatter={formatMonthShort}
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={{ stroke: VIZ.axis }}
                  interval='preserveStartEnd'
                  minTickGap={8}
                />
                <YAxis
                  tickFormatter={(value: number) => formatCount(value)}
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={false}
                  content={(props) => (
                    <ChartTooltip {...props} formatLabel={formatMonthShort} showTotal />
                  )}
                />
                {/* Rounded only at the top of each whole column; square at the baseline. */}
                <BarStack radius={[4, 4, 0, 0]}>
                  {workflows.map((workflow) => (
                    <Bar
                      key={workflow}
                      dataKey={workflow}
                      name={workflow}
                      fill={workflowColor(workflow, workflows)}
                      // A 2px surface-coloured gap between segments, not a border.
                      stroke={VIZ.surface}
                      strokeWidth={2}
                      maxBarSize={24}
                      activeBar={{ fillOpacity: 0.8 }}
                      isAnimationActive={false}
                    />
                  ))}
                </BarStack>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>
      }
      table={
        <CompactTable
          caption='Libraries sequenced per month, by workflow'
          columns={columns}
          rows={monthly}
          rowKey={(m) => m.month}
        />
      }
    />
  );
}

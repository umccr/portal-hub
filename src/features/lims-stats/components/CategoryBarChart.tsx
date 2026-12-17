import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { CategoryCount } from '../types';
import { ChartCard } from './ChartCard';
import { ChartTooltip } from './ChartTooltip';
import { CompactTable } from './CompactTable';
import { AXIS_TICK, VIZ } from './chart-theme';
import { formatCount } from './format';

interface CategoryBarChartProps {
  title: string;
  description: string;
  /** Column header for the category in the table view. */
  categoryLabel: string;
  data: readonly CategoryCount[];
  className?: string;
}

const ROW_HEIGHT = 32;

/**
 * One count per category as horizontal bars in a single hue, each value at its bar's tip. The
 * caller decides the order: largest first for nominal categories, natural order for ordered ones.
 */
export function CategoryBarChart({
  title,
  description,
  categoryLabel,
  data,
  className,
}: CategoryBarChartProps) {
  const rows = [...data];

  return (
    <ChartCard
      title={title}
      description={description}
      className={className}
      chart={
        <div style={{ height: rows.length * ROW_HEIGHT + 8 }}>
          <ResponsiveContainer width='100%' height='100%'>
            <BarChart
              data={rows}
              layout='vertical'
              margin={{ top: 0, right: 48, bottom: 0, left: 0 }}
              barCategoryGap={8}
            >
              <XAxis type='number' hide />
              <YAxis
                type='category'
                dataKey='name'
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={{ stroke: VIZ.axis }}
                width={80}
              />
              <Tooltip cursor={false} content={(props) => <ChartTooltip {...props} />} />
              <Bar
                dataKey='count'
                name='libraries'
                fill={VIZ.single}
                // Rounded at the data end, square at the baseline.
                radius={[0, 4, 4, 0]}
                maxBarSize={20}
                activeBar={{ fillOpacity: 0.8 }}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey='count'
                  position='right'
                  formatter={(value) => (typeof value === 'number' ? formatCount(value) : '')}
                  style={{
                    fill: 'var(--foreground)',
                    fontSize: 11,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
      table={
        <CompactTable
          caption={title}
          columns={[
            { key: 'name', header: categoryLabel, render: (row) => row.name },
            {
              key: 'count',
              header: 'Libraries',
              numeric: true,
              render: (row) => formatCount(row.count),
            },
          ]}
          rows={rows}
          rowKey={(row) => row.name}
        />
      }
    />
  );
}

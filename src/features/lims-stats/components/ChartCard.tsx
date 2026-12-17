import { useState, type ReactNode } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface ChartCardProps {
  title: string;
  description?: string;
  /** The chart, legend included. */
  chart: ReactNode;
  /** The same numbers as a table: every chart has one, so no value is reachable only by hovering. */
  table: ReactNode;
  className?: string;
}

/** A chart in a card, with a toggle to its table view. */
export function ChartCard({ title, description, chart, table, className }: ChartCardProps) {
  const [showTable, setShowTable] = useState(false);

  return (
    <Card className={cn('gap-4 py-5 shadow-none', className)}>
      <CardHeader className='px-5 pt-0'>
        <CardTitle className='text-sm font-semibold text-slate-900 dark:text-white'>
          {title}
        </CardTitle>
        {description && <CardDescription className='text-xs'>{description}</CardDescription>}
        <CardAction>
          <Button
            type='button'
            variant='ghost'
            size='table'
            // A toggle keeps one name; aria-pressed says whether the table is showing.
            aria-pressed={showTable}
            aria-label={`Show ${title} as a table`}
            onClick={() => setShowTable((current) => !current)}
            className='text-muted-foreground'
          >
            {showTable ? <BarChart3 /> : <Table2 />}
            {showTable ? 'Chart' : 'Table'}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className='px-5 last:pb-0'>{showTable ? table : chart}</CardContent>
    </Card>
  );
}

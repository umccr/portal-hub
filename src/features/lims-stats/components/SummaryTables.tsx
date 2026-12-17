import type { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatCalendarDate } from '@/utils/timeFormat';
import type { ProjectSummary, RunSummary } from '../types';
import { CompactTable } from './CompactTable';
import { formatCount } from './format';

function TableCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card className='gap-3 py-5 shadow-none'>
      <CardHeader className='px-5 pt-0'>
        <CardTitle className='text-sm font-semibold text-slate-900 dark:text-white'>
          {title}
        </CardTitle>
        <CardDescription className='text-xs'>{description}</CardDescription>
      </CardHeader>
      <CardContent className='px-5 last:pb-0'>{children}</CardContent>
    </Card>
  );
}

export function TopProjectsTable({ projects }: { projects: readonly ProjectSummary[] }) {
  return (
    <TableCard title='Top projects' description='By libraries sequenced'>
      <CompactTable
        caption='Top projects by libraries sequenced'
        rows={projects}
        rowKey={(p) => p.projectId}
        columns={[
          { key: 'project', header: 'Project', render: (p) => p.projectId },
          {
            key: 'libraries',
            header: 'Libraries',
            numeric: true,
            render: (p) => formatCount(p.libraries),
          },
          {
            key: 'subjects',
            header: 'Subjects',
            numeric: true,
            render: (p) => formatCount(p.subjects),
          },
          {
            key: 'latest',
            header: 'Latest run',
            numeric: true,
            render: (p) => formatCalendarDate(p.latestRunDate),
          },
        ]}
      />
    </TableCard>
  );
}

export function RecentRunsTable({ runs }: { runs: readonly RunSummary[] }) {
  return (
    <TableCard
      title='Recent sequencing runs'
      description='Libraries per run, clinical and research'
    >
      <CompactTable
        caption='Recent sequencing runs'
        rows={runs}
        rowKey={(r) => r.sequencingRunId}
        columns={[
          { key: 'run', header: 'Run', mono: true, render: (r) => r.sequencingRunId },
          {
            key: 'date',
            header: 'Date',
            numeric: true,
            render: (r) => formatCalendarDate(r.sequencingRunDate),
          },
          {
            key: 'libraries',
            header: 'Libraries',
            numeric: true,
            render: (r) => formatCount(r.libraries),
          },
          {
            key: 'clinical',
            header: 'Clinical',
            numeric: true,
            render: (r) => formatCount(r.clinical),
          },
          {
            key: 'research',
            header: 'Research',
            numeric: true,
            render: (r) => formatCount(r.research),
          },
        ]}
      />
    </TableCard>
  );
}

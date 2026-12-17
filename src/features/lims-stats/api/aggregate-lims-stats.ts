import type {
  CategoryCount,
  LimsKpi,
  LimsKpiKey,
  LimsRow,
  LimsStats,
  MonthlyWorkflowCount,
  ProjectSummary,
  RunSummary,
} from '../types';
import { QUALITIES, UNSPECIFIED, WORKFLOWS } from '../vocabulary';
import { addMonths, lastDayOfMonth, monthOf } from './dates';

export interface AggregateOptions {
  /** Complete months in the monthly chart. Default 12. */
  months?: number;
  /** Rows in the top-projects table. Default 5. */
  topProjects?: number;
  /** Rows in the recent-runs table. Default 5. */
  recentRuns?: number;
}

const KPI_COLUMNS: readonly { key: LimsKpiKey; label: string; column: keyof LimsRow }[] = [
  { key: 'libraries', label: 'Libraries', column: 'library_id' },
  { key: 'subjects', label: 'Subjects', column: 'internal_subject_id' },
  { key: 'samples', label: 'Samples', column: 'sample_id' },
  { key: 'sequencingRuns', label: 'Sequencing runs', column: 'sequencing_run_id' },
  { key: 'projects', label: 'Projects', column: 'project_id' },
];

const valueOf = (value: string | null | undefined) => value ?? UNSPECIFIED;

function distinctCount(rows: readonly LimsRow[], column: keyof LimsRow): number {
  const values = new Set<string>();
  for (const row of rows) {
    const value = row[column];
    if (value) values.add(value);
  }
  return values.size;
}

/** Known values in their fixed order, then any others the data has, alphabetically. */
function orderedKeys(known: readonly string[], seen: Iterable<string>): string[] {
  const extra = [...new Set(seen)].filter((value) => !known.includes(value)).sort();
  return [...known, ...extra];
}

/**
 * The Overview's LIMS stats from mart rows (one library on one run). Pure, so it is tested on a
 * small hand-made dataset; the real API may well return these aggregates itself.
 *
 * Rows dated after `asOf` are ignored. A library sequenced on several runs counts once in the
 * totals and breakdowns (by its latest row) and once in each month it was sequenced in.
 */
export function aggregateLimsStats(
  allRows: readonly LimsRow[],
  asOf: string,
  { months = 12, topProjects = 5, recentRuns = 5 }: AggregateOptions = {}
): LimsStats {
  const rows = allRows.filter((row) => row.sequencing_run_date <= asOf);
  const currentMonth = monthOf(asOf);
  const previousMonthEnd = lastDayOfMonth(addMonths(currentMonth, -1));
  const rowsBeforeThisMonth = rows.filter((row) => row.sequencing_run_date <= previousMonthEnd);

  const kpis: LimsKpi[] = KPI_COLUMNS.map(({ key, label, column }) => ({
    key,
    label,
    total: distinctCount(rows, column),
    previousTotal: distinctCount(rowsBeforeThisMonth, column),
  }));

  // Each library once, by its latest row.
  const latestByLibrary = new Map<string, LimsRow>();
  for (const row of rows) {
    const current = latestByLibrary.get(row.library_id);
    if (!current || row.sequencing_run_date > current.sequencing_run_date) {
      latestByLibrary.set(row.library_id, row);
    }
  }
  const libraries = [...latestByLibrary.values()];

  // Monthly libraries by workflow, for the complete months before this one.
  const monthKeys = Array.from({ length: months }, (_, i) => addMonths(currentMonth, i - months));
  const librariesByMonthWorkflow = new Map<string, Map<string, Set<string>>>();
  for (const row of rows) {
    const month = monthOf(row.sequencing_run_date);
    if (month < monthKeys[0] || month >= currentMonth) continue;
    const byWorkflow = librariesByMonthWorkflow.get(month) ?? new Map<string, Set<string>>();
    librariesByMonthWorkflow.set(month, byWorkflow);
    const workflow = valueOf(row.workflow);
    const ids = byWorkflow.get(workflow) ?? new Set<string>();
    byWorkflow.set(workflow, ids);
    ids.add(row.library_id);
  }
  const workflows = orderedKeys(
    WORKFLOWS,
    [...librariesByMonthWorkflow.values()].flatMap((byWorkflow) => [...byWorkflow.keys()])
  );
  const monthly: MonthlyWorkflowCount[] = monthKeys.map((month) => {
    const byWorkflowIds = librariesByMonthWorkflow.get(month);
    const byWorkflow = Object.fromEntries(
      workflows.map((workflow) => [workflow, byWorkflowIds?.get(workflow)?.size ?? 0])
    );
    const total = Object.values(byWorkflow).reduce((sum, count) => sum + count, 0);
    return { month, byWorkflow, total };
  });

  const countBy = (pick: (row: LimsRow) => string | null) => {
    const counts = new Map<string, number>();
    for (const row of libraries) {
      const key = valueOf(pick(row));
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  };

  const typeCounts = countBy((row) => row.type);
  const byType: CategoryCount[] = [...typeCounts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const qualityCounts = countBy((row) => row.quality);
  const byQuality: CategoryCount[] = orderedKeys(QUALITIES, qualityCounts.keys())
    .filter((name) => qualityCounts.has(name))
    .map((name) => ({ name, count: qualityCounts.get(name) ?? 0 }));

  // Top projects by distinct libraries.
  const projects = new Map<
    string,
    { libraries: Set<string>; subjects: Set<string>; latest: string }
  >();
  for (const row of rows) {
    if (!row.project_id) continue;
    const project = projects.get(row.project_id) ?? {
      libraries: new Set<string>(),
      subjects: new Set<string>(),
      latest: row.sequencing_run_date,
    };
    projects.set(row.project_id, project);
    project.libraries.add(row.library_id);
    if (row.internal_subject_id) project.subjects.add(row.internal_subject_id);
    if (row.sequencing_run_date > project.latest) project.latest = row.sequencing_run_date;
  }
  const topProjectRows: ProjectSummary[] = [...projects]
    .map(([projectId, p]) => ({
      projectId,
      libraries: p.libraries.size,
      subjects: p.subjects.size,
      latestRunDate: p.latest,
    }))
    .sort((a, b) => b.libraries - a.libraries || a.projectId.localeCompare(b.projectId))
    .slice(0, topProjects);

  // Latest runs, with their clinical and research library counts.
  const runs = new Map<
    string,
    { date: string; libraries: Set<string>; clinical: Set<string>; research: Set<string> }
  >();
  for (const row of rows) {
    const run = runs.get(row.sequencing_run_id) ?? {
      date: row.sequencing_run_date,
      libraries: new Set<string>(),
      clinical: new Set<string>(),
      research: new Set<string>(),
    };
    runs.set(row.sequencing_run_id, run);
    run.libraries.add(row.library_id);
    if (row.workflow === 'clinical') run.clinical.add(row.library_id);
    if (row.workflow === 'research') run.research.add(row.library_id);
  }
  const recentRunRows: RunSummary[] = [...runs]
    .map(([sequencingRunId, r]) => ({
      sequencingRunId,
      sequencingRunDate: r.date,
      libraries: r.libraries.size,
      clinical: r.clinical.size,
      research: r.research.size,
    }))
    .sort(
      (a, b) =>
        b.sequencingRunDate.localeCompare(a.sequencingRunDate) ||
        b.sequencingRunId.localeCompare(a.sequencingRunId)
    )
    .slice(0, recentRuns);

  return {
    asOf,
    previousMonthEnd,
    kpis,
    workflows,
    monthly,
    byType,
    byQuality,
    topProjects: topProjectRows,
    recentRuns: recentRunRows,
  };
}

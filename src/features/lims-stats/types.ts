/**
 * One row of the warehouse's LIMS mart: one library on one sequencing run.
 *
 * The column names follow orcavault's dbt model `models/mart/centre/lims.sql`, so the real API can
 * return its rows unchanged. Only the columns these stats read are listed.
 */
export interface LimsRow {
  sequencing_run_id: string;
  /** Calendar date, `YYYY-MM-DD`. */
  sequencing_run_date: string;
  library_id: string;
  internal_subject_id: string | null;
  external_subject_id: string | null;
  sample_id: string | null;
  external_sample_id: string | null;
  project_id: string | null;
  owner_id: string | null;
  workflow: string | null;
  phenotype: string | null;
  type: string | null;
  assay: string | null;
  quality: string | null;
  source: string | null;
  /** ISO 8601 timestamp. */
  load_datetime: string;
}

export type LimsKpiKey = 'libraries' | 'subjects' | 'samples' | 'sequencingRuns' | 'projects';

export interface LimsKpi {
  key: LimsKpiKey;
  label: string;
  /** Distinct count across every row up to the stats' `asOf` date. */
  total: number;
  /** The same count up to the end of the previous calendar month. */
  previousTotal: number;
}

export interface MonthlyWorkflowCount {
  /** `YYYY-MM`. */
  month: string;
  /** Distinct libraries sequenced that month, per workflow. Every workflow in `LimsStats.workflows` has a key. */
  byWorkflow: Record<string, number>;
  total: number;
}

export interface CategoryCount {
  name: string;
  count: number;
}

export interface ProjectSummary {
  projectId: string;
  libraries: number;
  subjects: number;
  /** `YYYY-MM-DD`. */
  latestRunDate: string;
}

export interface RunSummary {
  sequencingRunId: string;
  /** `YYYY-MM-DD`. */
  sequencingRunDate: string;
  libraries: number;
  clinical: number;
  research: number;
}

/** The aggregate the Overview's "LIMS at a glance" section renders. */
export interface LimsStats {
  /** The date the stats run to, `YYYY-MM-DD`. */
  asOf: string;
  /** Last day of the month before `asOf`'s, `YYYY-MM-DD`: what each KPI's change is measured from. */
  previousMonthEnd: string;
  kpis: LimsKpi[];
  /** Series of the monthly chart, in their fixed colour order. */
  workflows: string[];
  /** The last 12 complete calendar months before `asOf`'s month, oldest first. */
  monthly: MonthlyWorkflowCount[];
  /** Distinct libraries per library type, largest first. */
  byType: CategoryCount[];
  /** Distinct libraries per quality, best first. */
  byQuality: CategoryCount[];
  /** Projects with the most libraries, largest first. */
  topProjects: ProjectSummary[];
  /** The latest sequencing runs, newest first. */
  recentRuns: RunSummary[];
}

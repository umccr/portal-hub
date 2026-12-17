import { describe, expect, it } from 'vitest';
import type { LimsRow } from '../../types';
import { aggregateLimsStats } from '../aggregate-lims-stats';

/** A hand-made row with only the columns under test set. */
function row(overrides: Partial<LimsRow> & Pick<LimsRow, 'library_id'>): LimsRow {
  return {
    sequencing_run_id: '260105_MOCK01_0001_AMOCKFLOWX',
    sequencing_run_date: '2026-01-05',
    internal_subject_id: null,
    external_subject_id: null,
    sample_id: null,
    external_sample_id: null,
    project_id: null,
    owner_id: null,
    workflow: null,
    phenotype: null,
    type: null,
    assay: null,
    quality: null,
    source: null,
    load_datetime: '2026-01-06T02:00:00Z',
    ...overrides,
  };
}

const RUN_JAN = {
  sequencing_run_id: '260105_MOCK01_0001_AMOCKFLOWX',
  sequencing_run_date: '2026-01-05',
};
const RUN_FEB = {
  sequencing_run_id: '260210_MOCK01_0002_AMOCKFLOWX',
  sequencing_run_date: '2026-02-10',
};
const RUN_MAR = {
  sequencing_run_id: '260302_MOCK01_0003_AMOCKFLOWX',
  sequencing_run_date: '2026-03-02',
};
const RUN_LATER = {
  sequencing_run_id: '260401_MOCK01_0004_AMOCKFLOWX',
  sequencing_run_date: '2026-04-01',
};

const ROWS: LimsRow[] = [
  // January: two clinical, one research.
  row({
    ...RUN_JAN,
    library_id: 'L9900001',
    internal_subject_id: 'SBJ90001',
    sample_id: 'MOCK-S00001',
    project_id: 'MockCohortA',
    workflow: 'clinical',
    type: 'WGS',
    quality: 'good',
  }),
  row({
    ...RUN_JAN,
    library_id: 'L9900002',
    internal_subject_id: 'SBJ90001',
    sample_id: 'MOCK-S00002',
    project_id: 'MockCohortA',
    workflow: 'clinical',
    type: 'WGS',
    quality: 'poor',
  }),
  row({
    ...RUN_JAN,
    library_id: 'L9900003',
    internal_subject_id: 'SBJ90002',
    sample_id: 'MOCK-S00003',
    project_id: 'DemoStudyB',
    workflow: 'research',
    type: 'WTS',
    quality: 'good',
  }),
  // February: one research, one control with no subject.
  row({
    ...RUN_FEB,
    library_id: 'L9900004',
    internal_subject_id: 'SBJ90003',
    sample_id: 'MOCK-S00004',
    project_id: 'DemoStudyB',
    workflow: 'research',
    type: 'WGS',
    quality: 'borderline',
  }),
  row({
    ...RUN_FEB,
    library_id: 'L9900005',
    project_id: 'DemoStudyB',
    workflow: 'control',
    type: 'ctDNA',
    quality: 'good',
  }),
  // March (the asOf month): a new project, and a top-up of January's L9900001.
  row({
    ...RUN_MAR,
    library_id: 'L9900006',
    internal_subject_id: 'SBJ90004',
    sample_id: 'MOCK-S00005',
    project_id: 'MockTrialC',
    workflow: 'clinical',
    type: 'WGS',
    quality: 'good',
  }),
  row({
    ...RUN_MAR,
    library_id: 'L9900001',
    internal_subject_id: 'SBJ90001',
    sample_id: 'MOCK-S00001',
    project_id: 'MockCohortA',
    workflow: 'clinical',
    type: 'WGS',
    quality: 'good',
  }),
  // After asOf: ignored everywhere.
  row({
    ...RUN_LATER,
    library_id: 'L9900007',
    internal_subject_id: 'SBJ90005',
    sample_id: 'MOCK-S00006',
    project_id: 'DemoPilotF',
    workflow: 'research',
    type: '10X',
    quality: 'good',
  }),
];

const AS_OF = '2026-03-15';

describe('aggregateLimsStats', () => {
  const stats = aggregateLimsStats(ROWS, AS_OF, { months: 2, topProjects: 2, recentRuns: 2 });

  it('reports the dates the numbers run to and compare against', () => {
    expect(stats.asOf).toBe(AS_OF);
    expect(stats.previousMonthEnd).toBe('2026-02-28');
  });

  it('counts distinct entities to asOf and to the end of last month', () => {
    const kpis = Object.fromEntries(stats.kpis.map((k) => [k.key, [k.total, k.previousTotal]]));

    expect(kpis).toEqual({
      libraries: [6, 5],
      subjects: [4, 3],
      samples: [5, 4],
      sequencingRuns: [3, 2],
      projects: [3, 2],
    });
    expect(stats.kpis.map((k) => k.label)).toEqual([
      'Libraries',
      'Subjects',
      'Samples',
      'Sequencing runs',
      'Projects',
    ]);
  });

  it('buckets the complete months before asOf by workflow, in the fixed series order', () => {
    expect(stats.workflows).toEqual(['clinical', 'research', 'qc', 'control', 'manual']);
    expect(stats.monthly).toEqual([
      {
        month: '2026-01',
        byWorkflow: { clinical: 2, research: 1, qc: 0, control: 0, manual: 0 },
        total: 3,
      },
      {
        month: '2026-02',
        byWorkflow: { clinical: 0, research: 1, qc: 0, control: 1, manual: 0 },
        total: 2,
      },
    ]);
  });

  it('counts each library once by type (largest first) and quality (best first)', () => {
    // L9900001 was sequenced twice but counts once, by its latest (March) row.
    expect(stats.byType).toEqual([
      { name: 'WGS', count: 4 },
      { name: 'ctDNA', count: 1 },
      { name: 'WTS', count: 1 },
    ]);
    expect(stats.byQuality).toEqual([
      { name: 'good', count: 4 },
      { name: 'borderline', count: 1 },
      { name: 'poor', count: 1 },
    ]);
  });

  it('ranks projects by libraries, with subjects and latest run', () => {
    expect(stats.topProjects).toEqual([
      { projectId: 'DemoStudyB', libraries: 3, subjects: 2, latestRunDate: '2026-02-10' },
      { projectId: 'MockCohortA', libraries: 2, subjects: 1, latestRunDate: '2026-03-02' },
    ]);
  });

  it('lists the latest runs first, with clinical and research counts', () => {
    expect(stats.recentRuns).toEqual([
      {
        sequencingRunId: RUN_MAR.sequencing_run_id,
        sequencingRunDate: '2026-03-02',
        libraries: 2,
        clinical: 2,
        research: 0,
      },
      {
        sequencingRunId: RUN_FEB.sequencing_run_id,
        sequencingRunDate: '2026-02-10',
        libraries: 2,
        clinical: 0,
        research: 1,
      },
    ]);
  });

  it('shows values outside the known vocabularies after the known ones', () => {
    const withUnknowns = aggregateLimsStats(
      [
        row({ ...RUN_FEB, library_id: 'L9900101', workflow: 'bcl', quality: 'great' }),
        row({ ...RUN_FEB, library_id: 'L9900102', workflow: null, quality: 'good' }),
      ],
      AS_OF,
      { months: 1 }
    );

    expect(withUnknowns.workflows).toEqual([
      'clinical',
      'research',
      'qc',
      'control',
      'manual',
      'bcl',
      'unspecified',
    ]);
    expect(withUnknowns.byQuality.map((q) => q.name)).toEqual(['good', 'great']);
  });

  it('copes with no rows at all', () => {
    const empty = aggregateLimsStats([], AS_OF);

    expect(empty.kpis.every((k) => k.total === 0 && k.previousTotal === 0)).toBe(true);
    expect(empty.monthly).toHaveLength(12);
    expect(empty.monthly.every((m) => m.total === 0)).toBe(true);
    expect(empty.byType).toEqual([]);
    expect(empty.topProjects).toEqual([]);
    expect(empty.recentRuns).toEqual([]);
  });
});

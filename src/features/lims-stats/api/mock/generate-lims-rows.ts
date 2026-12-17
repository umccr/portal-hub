/**
 * Synthetic LIMS rows for the mock `getLimsStats()`.
 *
 * Everything here is invented, generated from a seed: no row is copied from, or modelled on, any
 * real record. Identifiers are deliberately unlike real ones so a screenshot can never be mistaken
 * for patient data: libraries `L99NNNNN`, subjects `SBJ9NNNN`, `MOCK-` prefixes elsewhere, runs
 * on the made-up instrument `MOCK01`, and invented project and owner names.
 */
import type { LimsRow } from '../../types';
import { addMonths, monthOf, toIsoDate } from '../dates';
import { mulberry32, randomInt, weightedPick } from './prng';

interface MockProject {
  id: string;
  owner: string;
  /** Months after the start of the generated window when the project's first library is sequenced. */
  startsAfterMonths: number;
  weight: number;
}

/** Invented names only; never a real project, lab or person. */
export const MOCK_PROJECTS: readonly MockProject[] = [
  { id: 'MockCohortA', owner: 'MockLab', startsAfterMonths: 0, weight: 5 },
  { id: 'DemoStudyB', owner: 'DemoGroup', startsAfterMonths: 0, weight: 4 },
  { id: 'MockTrialC', owner: 'MockLab', startsAfterMonths: 0, weight: 3 },
  { id: 'DemoPanelD', owner: 'SyntheticCore', startsAfterMonths: 3, weight: 3 },
  { id: 'MockSurveyE', owner: 'DemoGroup', startsAfterMonths: 6, weight: 2 },
  { id: 'DemoPilotF', owner: 'SyntheticCore', startsAfterMonths: 9, weight: 2 },
  { id: 'MockAtlasG', owner: 'MockLab', startsAfterMonths: 12, weight: 2 },
  { id: 'DemoRegistryH', owner: 'DemoGroup', startsAfterMonths: 14, weight: 1 },
];

const WORKFLOW_WEIGHTS = [
  ['research', 50],
  ['clinical', 34],
  ['qc', 10],
  ['manual', 6],
] as const;

const TYPE_WEIGHTS = [
  ['WGS', 38],
  ['WTS', 18],
  ['TSO-DNA', 14],
  ['ctDNA', 12],
  ['TSO-RNA', 10],
  ['10X', 8],
] as const;

const ASSAY_BY_TYPE: Record<string, string> = {
  WGS: 'mock-wgs-pcr-free',
  WTS: 'mock-rna-polya',
  ctDNA: 'mock-ctdna-panel',
  'TSO-DNA': 'mock-panel-dna',
  'TSO-RNA': 'mock-panel-rna',
  '10X': 'mock-single-cell',
};

const QUALITY_WEIGHTS = [
  ['good', 72],
  ['borderline', 14],
  ['poor', 10],
  ['very-poor', 4],
] as const;

export interface GenerateMockLimsRowsOptions {
  seed: number;
  /** Last date to generate, `YYYY-MM-DD`. */
  asOf: string;
  /** Whole months of history before `asOf`'s month. Defaults to 14, enough for a 12-month chart. */
  months?: number;
}

interface MockSubject {
  internal: string;
  external: string;
  sample: { id: string; external: string } | null;
}

const DAY_MS = 86_400_000;

const pad = (value: number, width: number) => String(value).padStart(width, '0');

export function generateMockLimsRows({
  seed,
  asOf,
  months = 14,
}: GenerateMockLimsRowsOptions): LimsRow[] {
  const rng = mulberry32(seed);
  const windowStartMonth = addMonths(monthOf(asOf), -months);
  const end = new Date(`${asOf}T00:00:00Z`);

  const subjectsByProject = new Map<string, MockSubject[]>();
  let runCount = 0;
  let libraryCount = 0;
  let subjectCount = 0;
  let sampleCount = 0;

  const newSample = () => {
    sampleCount += 1;
    return { id: `MOCK-S${pad(sampleCount, 5)}`, external: `MOCK-ES${pad(sampleCount, 5)}` };
  };

  const rows: LimsRow[] = [];

  for (
    let day = new Date(`${windowStartMonth}-01T00:00:00Z`);
    day <= end;
    day = new Date(day.getTime() + DAY_MS)
  ) {
    // Runs on about half of the weekdays.
    const weekday = day.getUTCDay();
    if (weekday === 0 || weekday === 6 || rng() > 0.45) continue;

    const date = toIsoDate(day);
    const monthsIn = monthIndexFrom(windowStartMonth, monthOf(date));
    const activeProjects = MOCK_PROJECTS.filter((p) => p.startsAfterMonths <= monthsIn);

    runCount += 1;
    const yymmdd = `${date.slice(2, 4)}${date.slice(5, 7)}${date.slice(8, 10)}`;
    const runId = `${yymmdd}_MOCK01_${pad(runCount, 4)}_AMOCKFLOWX`;
    const loadDate = toIsoDate(new Date(day.getTime() + DAY_MS));
    const loadDatetime = `${loadDate}T0${randomInt(rng, 1, 5)}:${pad(randomInt(rng, 0, 59), 2)}:00Z`;

    // A gentle upward trend, so the monthly chart has a shape to read.
    const growth = 1 + 0.35 * (monthsIn / Math.max(months, 1));
    const libraries = Math.round(randomInt(rng, 18, 44) * growth);
    const controls = randomInt(rng, 1, 2);

    for (let i = 0; i < libraries; i += 1) {
      libraryCount += 1;
      const libraryId = `L99${pad(libraryCount, 5)}`;
      const project = weightedPick(
        rng,
        activeProjects.map((p) => [p, p.weight] as const)
      );
      const type = weightedPick(rng, TYPE_WEIGHTS);
      const quality = weightedPick(rng, QUALITY_WEIGHTS);

      if (i < controls) {
        rows.push({
          sequencing_run_id: runId,
          sequencing_run_date: date,
          library_id: libraryId,
          internal_subject_id: null,
          external_subject_id: null,
          sample_id: null,
          external_sample_id: null,
          project_id: project.id,
          owner_id: project.owner,
          workflow: 'control',
          phenotype: 'negative-control',
          type,
          assay: ASSAY_BY_TYPE[type],
          quality,
          source: 'water',
          load_datetime: loadDatetime,
        });
        continue;
      }

      const subjects = subjectsByProject.get(project.id) ?? [];
      subjectsByProject.set(project.id, subjects);
      let subject: MockSubject;
      if (subjects.length === 0 || rng() < 0.55) {
        subjectCount += 1;
        subject = {
          internal: `SBJ9${pad(subjectCount, 4)}`,
          external: `MOCK-EXT-${pad(subjectCount, 4)}`,
          sample: null,
        };
        subjects.push(subject);
      } else {
        subject = subjects[Math.floor(rng() * subjects.length)];
      }

      // Most libraries come from a new sample; some are a further library from the subject's last one.
      const sample = subject.sample && rng() < 0.15 ? subject.sample : newSample();
      subject.sample = sample;

      const phenotype = rng() < 0.6 ? 'tumor' : 'normal';
      const source =
        phenotype === 'normal'
          ? 'blood'
          : type === 'ctDNA'
            ? 'plasma'
            : weightedPick(rng, [
                ['tissue', 6],
                ['FFPE', 4],
              ] as const);

      rows.push({
        sequencing_run_id: runId,
        sequencing_run_date: date,
        library_id: libraryId,
        internal_subject_id: subject.internal,
        external_subject_id: subject.external,
        sample_id: sample.id,
        external_sample_id: sample.external,
        project_id: project.id,
        owner_id: project.owner,
        workflow: weightedPick(rng, WORKFLOW_WEIGHTS),
        phenotype,
        type,
        assay: ASSAY_BY_TYPE[type],
        quality,
        source,
        load_datetime: loadDatetime,
      });
    }
  }

  return rows;
}

function monthIndexFrom(startMonth: string, month: string): number {
  const [startYear, startIndex] = startMonth.split('-').map(Number);
  const [year, index] = month.split('-').map(Number);
  return (year - startYear) * 12 + (index - startIndex);
}

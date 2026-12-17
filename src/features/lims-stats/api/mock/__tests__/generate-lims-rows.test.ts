import { describe, expect, it } from 'vitest';
import { generateMockLimsRows, MOCK_PROJECTS } from '../generate-lims-rows';
import { mulberry32 } from '../prng';

const AS_OF = '2026-12-18';

describe('mulberry32', () => {
  it('repeats the same sequence for the same seed, in [0, 1)', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const first = Array.from({ length: 5 }, () => a());

    expect(Array.from({ length: 5 }, () => b())).toEqual(first);
    expect(first.every((value) => value >= 0 && value < 1)).toBe(true);
  });
});

describe('generateMockLimsRows', () => {
  it('is deterministic: the same seed and date give identical rows', () => {
    const first = generateMockLimsRows({ seed: 7, asOf: AS_OF });
    const second = generateMockLimsRows({ seed: 7, asOf: AS_OF });

    expect(first.length).toBeGreaterThan(1000);
    expect(second).toEqual(first);
  });

  it('gives different rows for a different seed', () => {
    const a = generateMockLimsRows({ seed: 7, asOf: AS_OF });
    const b = generateMockLimsRows({ seed: 8, asOf: AS_OF });

    expect(b).not.toEqual(a);
  });

  it('stays inside the window: 14 whole months before asOf, never after it', () => {
    const rows = generateMockLimsRows({ seed: 7, asOf: AS_OF });
    const dates = rows.map((row) => row.sequencing_run_date).sort();

    expect(dates[0] >= '2025-10-01').toBe(true);
    expect(dates[dates.length - 1] <= AS_OF).toBe(true);
  });

  it('uses only obviously synthetic identifiers and invented names', () => {
    const rows = generateMockLimsRows({ seed: 7, asOf: AS_OF });
    const projectIds = new Set(MOCK_PROJECTS.map((p) => p.id));
    const owners = new Set(MOCK_PROJECTS.map((p) => p.owner));

    for (const row of rows) {
      expect(row.library_id).toMatch(/^L99\d{5}$/);
      expect(row.sequencing_run_id).toMatch(/^\d{6}_MOCK01_\d{4}_AMOCKFLOWX$/);
      expect(row.sequencing_run_id.slice(0, 6)).toBe(
        row.sequencing_run_date.replaceAll('-', '').slice(2)
      );
      if (row.internal_subject_id !== null) expect(row.internal_subject_id).toMatch(/^SBJ9\d{4}$/);
      if (row.external_subject_id !== null)
        expect(row.external_subject_id).toMatch(/^MOCK-EXT-\d{4}$/);
      if (row.sample_id !== null) expect(row.sample_id).toMatch(/^MOCK-S\d{5}$/);
      if (row.external_sample_id !== null) expect(row.external_sample_id).toMatch(/^MOCK-ES\d{5}$/);
      expect(projectIds.has(row.project_id ?? '')).toBe(true);
      expect(owners.has(row.owner_id ?? '')).toBe(true);
    }
  });

  it('gives every library its own id', () => {
    const rows = generateMockLimsRows({ seed: 7, asOf: AS_OF });
    expect(new Set(rows.map((row) => row.library_id)).size).toBe(rows.length);
  });
});

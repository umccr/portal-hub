/**
 * Categorical values of the LIMS columns the stats group by.
 *
 * These are generic sequencing-lab categories chosen for the mock data and the chart order; the
 * column names come from the dbt model, the values do not come from any warehouse data. Values the
 * real API returns that are not listed here still show, after the listed ones.
 */

/** `workflow`, in the monthly chart's fixed series (and colour) order. */
export const WORKFLOWS = ['clinical', 'research', 'qc', 'control', 'manual'] as const;

/** `type`. */
export const LIBRARY_TYPES = ['WGS', 'WTS', 'ctDNA', 'TSO-DNA', 'TSO-RNA', '10X'] as const;

/** `quality`, best first: the order its chart keeps. */
export const QUALITIES = ['good', 'borderline', 'poor', 'very-poor'] as const;

/** Label for a missing value in a grouped count. */
export const UNSPECIFIED = 'unspecified';

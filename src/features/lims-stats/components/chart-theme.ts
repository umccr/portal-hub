import { WORKFLOWS } from '../vocabulary';

/**
 * Chart colours as CSS variables (defined in globals.css), so light and dark each get their own
 * validated steps and a theme switch repaints without a re-render.
 */
export const VIZ = {
  surface: 'var(--viz-surface)',
  grid: 'var(--viz-grid)',
  axis: 'var(--viz-axis)',
  other: 'var(--viz-other)',
  /** The single hue for one-series charts. */
  single: 'var(--viz-series-1)',
} as const;

const SLOT_COUNT = 8;

/** Categorical slot `n` (0-based) in the fixed order; past the eighth, the de-emphasis grey. */
export function seriesColor(index: number): string {
  return index >= 0 && index < SLOT_COUNT ? `var(--viz-series-${index + 1})` : VIZ.other;
}

/**
 * A workflow's colour follows the workflow, not its position in whatever list is on screen: the
 * known workflows keep their slots in every chart, and unknown ones take the slots after them.
 */
export function workflowColor(workflow: string, workflows: readonly string[]): string {
  const known = (WORKFLOWS as readonly string[]).indexOf(workflow);
  if (known >= 0) return seriesColor(known);
  const extras = workflows.filter((w) => !(WORKFLOWS as readonly string[]).includes(w));
  return seriesColor(WORKFLOWS.length + extras.indexOf(workflow));
}

/** Axis tick text: secondary ink, aligned digits. */
export const AXIS_TICK = {
  fill: 'var(--muted-foreground)',
  fontSize: 11,
  fontVariantNumeric: 'tabular-nums',
} as const;

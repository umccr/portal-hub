/**
 * The one entry point for LIMS stats. Everything else (the hook, the components) depends only on
 * `getLimsStats()` and the `LimsStats` type, so connecting the warehouse API means replacing this
 * file's body with a fetch; nothing else changes.
 *
 * MOCK: today it returns synthetic data, generated in the browser from a fixed seed. There is
 * deliberately no MSW or service worker: a worker registered by this root app would intercept
 * requests from every other portal app on the origin.
 */
import type { LimsStats } from '../types';
import { aggregateLimsStats } from './aggregate-lims-stats';
import { toIsoDate } from './dates';
import { generateMockLimsRows } from './mock/generate-lims-rows';

/** Fixed, so the mock looks the same on every load. */
export const MOCK_SEED = 20261218;

/** A short pause, so the loading state is visible as it will be with a real request. */
const MOCK_LATENCY_MS = 300;

export async function getLimsStats(): Promise<LimsStats> {
  const asOf = toIsoDate(new Date());
  const rows = generateMockLimsRows({ seed: MOCK_SEED, asOf });
  await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));
  return aggregateLimsStats(rows, asOf);
}

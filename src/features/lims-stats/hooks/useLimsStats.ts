import { useQuery } from '@tanstack/react-query';
import { getLimsStats } from '../api';

export const LIMS_STATS_QUERY_KEY = ['lims-stats'] as const;

/**
 * LIMS stats for the Overview. Errors are returned rather than thrown (the app's default), so the
 * section shows its own error state and the rest of the page stays usable.
 */
export function useLimsStats() {
  return useQuery({
    queryKey: LIMS_STATS_QUERY_KEY,
    queryFn: getLimsStats,
    throwOnError: false,
  });
}

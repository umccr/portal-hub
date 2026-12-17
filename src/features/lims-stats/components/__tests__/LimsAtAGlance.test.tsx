import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { aggregateLimsStats } from '../../api/aggregate-lims-stats';
import { generateMockLimsRows } from '../../api/mock/generate-lims-rows';
import { LIMS_STATS_QUERY_KEY } from '../../hooks/useLimsStats';
import { LimsAtAGlance } from '../LimsAtAGlance';

const AS_OF = '2026-12-18';
const stats = aggregateLimsStats(generateMockLimsRows({ seed: 1, asOf: AS_OF }), AS_OF);

function renderWithStats() {
  const client = new QueryClient();
  client.setQueryData(LIMS_STATS_QUERY_KEY, stats);
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <LimsAtAGlance />
    </QueryClientProvider>
  );
}

describe('LimsAtAGlance', () => {
  it('shows a tile per KPI with its change since the end of last month', () => {
    const html = renderWithStats();
    for (const label of ['Libraries', 'Subjects', 'Samples', 'Sequencing runs', 'Projects']) {
      expect(html).toContain(`>${label}</p>`);
    }
    expect(html).toContain('since 30 Nov');
  });

  it('titles the three charts, each with a table-view toggle', () => {
    const html = renderWithStats();
    expect(html).toContain('Libraries sequenced per month');
    expect(html).toContain('Libraries by type');
    expect(html).toContain('Libraries by quality');
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(3);
  });

  it('lists the top projects and the latest runs', () => {
    const html = renderWithStats();
    expect(html).toContain('Top projects');
    expect(html).toContain(stats.topProjects[0].projectId);
    expect(html).toContain('Recent sequencing runs');
    expect(html).toContain(stats.recentRuns[0].sequencingRunId);
  });
});

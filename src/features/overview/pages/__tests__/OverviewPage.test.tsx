import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import { OverviewPage } from '../OverviewPage';
import { PORTAL_APPS } from '../../data/portal-apps';

// The header is shell state, not page content: stub the registration hook so the page can
// render standalone.
vi.mock('@/context/app-shell-context', () => ({
  useAppShellHeader: vi.fn(),
}));

function renderOverview(user: AuthContextValue['user'] = {}) {
  const auth: AuthContextValue = {
    isAuthenticated: true,
    user,
    groups: [],
    isLoading: false,
    signIn: vi.fn(),
    logout: vi.fn(),
  };

  return renderToStaticMarkup(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <AuthContext.Provider value={auth}>
          <OverviewPage />
        </AuthContext.Provider>
      </QueryClientProvider>
    </MemoryRouter>
  );
}

describe('OverviewPage', () => {
  it('greets the signed-in user by name when one is available', () => {
    expect(renderOverview({ name: 'Test User' })).toContain('Welcome, Test User');
  });

  it('still greets when the profile carries no name', () => {
    const html = renderOverview();
    expect(html).toContain('Welcome');
    expect(html).not.toContain('Welcome,');
  });

  it('links the Curation card to /curation/ as a plain anchor', () => {
    const html = renderOverview();
    const card = /<a [^>]*href="\/curation\/"[^>]*>(.*?)<\/a>/s.exec(html);

    expect(card).not.toBeNull();
    expect(card?.[1]).toContain('Curation');
    expect(card?.[1]).toContain('LIMS tables and curation views for the curation team');
    // A full page load into another app: no new tab, no router-only attributes.
    expect(card?.[0]).not.toContain('target=');
    expect(card?.[0]).not.toContain('data-discover');
  });

  it('renders a card for every portal app', () => {
    const html = renderOverview();
    for (const app of PORTAL_APPS) {
      expect(html).toContain(`href="${app.href}"`);
      expect(html).toContain(app.name);
    }
  });

  it('labels the LIMS section as mock data and shows its loading state', () => {
    const html = renderOverview();
    expect(html).toContain('LIMS at a glance');
    expect(html).toContain('Mock data');
    expect(html).toContain('Synthetic data; will be replaced by the warehouse API.');
    expect(html).toContain('aria-busy="true"');
  });
});

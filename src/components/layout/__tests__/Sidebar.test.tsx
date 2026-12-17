import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { Sidebar } from '../Sidebar';
import { AppShellContext, type AppShellContextValue } from '../../../context/app-shell-context';

function render(collapsed = false) {
  const value = {
    isSidebarCollapsed: collapsed,
    toggleSidebar: vi.fn(),
  } as unknown as AppShellContextValue;

  return renderToStaticMarkup(
    <MemoryRouter initialEntries={['/']}>
      <AppShellContext.Provider value={value}>
        {(<Sidebar />) as ReactNode}
      </AppShellContext.Provider>
    </MemoryRouter>
  );
}

describe('Sidebar', () => {
  it('carries the portal branding', () => {
    const markup = render();
    expect(markup).toContain('>CCGCM<');
    expect(markup).toContain('>PORTAL<');
  });

  it('links only to the Overview, marked as the current page at the index route', () => {
    const markup = render();
    expect(markup.match(/href="/g)).toHaveLength(1);
    expect(markup).toContain('href="/"');
    expect(markup).toContain('aria-current="page"');
  });

  it('has no catalogue sections or About link', () => {
    const markup = render();
    expect(markup).not.toContain('Sections');
    expect(markup).not.toContain('href="/about"');
  });

  it('places the collapse control after the nav, below the divider', () => {
    const markup = render();
    expect(markup.indexOf('href="/"')).toBeLessThan(markup.indexOf('border-t'));
    expect(markup.indexOf('border-t')).toBeLessThan(markup.indexOf('Collapse sidebar'));
  });

  it('drops the labels when collapsed, keeping the link', () => {
    const markup = render(true);
    expect(markup).not.toContain('>PORTAL<');
    expect(markup).toContain('href="/"');
    expect(markup).toContain('Expand sidebar');
  });
});

import { ClipboardList, type LucideIcon } from 'lucide-react';

export interface PortalApp {
  id: string;
  name: string;
  description: string;
  /**
   * The app's path on this origin, with its trailing slash (e.g. `/curation/`). Each portal app is
   * a separate build under its own path, so this is a full page load, not a route in this app.
   */
  href: string;
  icon: LucideIcon;
}

/** The app cards on the Overview. Adding an app is one entry here. */
export const PORTAL_APPS: readonly PortalApp[] = [
  {
    id: 'curation',
    name: 'Curation',
    description: 'LIMS tables and curation views for the curation team',
    href: '/curation/',
    icon: ClipboardList,
  },
];

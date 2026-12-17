// ---------------------------------------------------------------------------
// Centralised localStorage key names.
// Every portal app shares this origin, and so shares one localStorage. All of
// this app's keys therefore carry the `portal-hub:` prefix, so another app's
// state (its last visited page, say, which is a path in *that* app) is never
// read here. The useLocalStorage hook appends a `:v1` version suffix, so define
// base keys only.
// ---------------------------------------------------------------------------

/** Namespace prefix for all of this app's localStorage keys. */
export const STORAGE_PREFIX = 'portal-hub';

/** User theme preference ('light' | 'dark' | 'system'). */
export const THEME_STORAGE_KEY = `${STORAGE_PREFIX}:theme`;

/** Last authenticated route (path + query + hash) for redirect-after-login. */
export const LAST_VISITED_PAGE_STORAGE_KEY = `${STORAGE_PREFIX}:last-visited-page`;

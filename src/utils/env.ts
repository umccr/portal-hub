/**
 * Runtime configuration, merged over the values Vite inlined at build time.
 *
 * The pipeline builds this app once and promotes the same artifact from dev to prod, so nothing
 * environment-specific may be baked in. Each environment's site gets its own `/env.js`, written
 * by the portal's env config Lambda, which sets `window.config` before the app module runs
 * (see the script tag in index.html). Locally, `public/env.js` sets an empty object and the
 * `VITE_*` variables that start.sh exports are the build-time values below.
 *
 * `window.config` is merged **per key** rather than replacing the whole object: a partially
 * populated `env.js` must not silently revert every other key to whatever the build inlined, since
 * on the portal that would mean falling back to a different environment's settings.
 */

/**
 * Most values are strings. env.js may also carry a list (`VITE_COG_IDENTITY_PROVIDERS` is a JSON
 * array there), so values are `unknown` and each reader narrows its own key.
 */
type EnvRecord = Record<string, unknown>;

declare global {
  interface Window {
    /** The portal's runtime config, set by /env.js. */
    config?: EnvRecord;
  }
}

const buildTimeEnv = import.meta.env as unknown as EnvRecord;

export const env: EnvRecord = {
  ...buildTimeEnv,
  // Drop undefined values so a key present-but-unset in env.js does not mask the build-time one.
  ...Object.fromEntries(
    Object.entries((typeof window === 'undefined' ? undefined : window.config) ?? {}).filter(
      ([, value]) => value !== undefined && value !== ''
    )
  ),
};

/** Names from `required` that are absent or empty, in the order given. */
export function missingEnv(required: readonly string[]): string[] {
  return required.filter((name) => !env[name]);
}

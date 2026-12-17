import type {
  AppEnvironment,
  DeployedEnvironment,
  EnvironmentContextValue,
} from './environment-context';

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]']);

/** Canonical portal hostname for each deployed environment (also used by the env switcher). */
export const ENVIRONMENT_HOSTNAMES: Record<DeployedEnvironment, string> = {
  dev: 'portal.ccgcm.dev',
  prod: 'portal.ccgcm.org',
};

export function resolveEnvironmentFromHostname(hostname: string): AppEnvironment {
  if (LOCAL_HOSTNAMES.has(hostname)) return 'local';
  if (hostname === ENVIRONMENT_HOSTNAMES.prod) return 'prod';
  // The dev hostname, and anything unrecognised: never claim prod by default.
  return 'dev';
}

/** Deployed environments, ordered as they appear in the env switcher. */
export const DEPLOYED_ENVIRONMENTS = ['dev', 'prod'] as const satisfies readonly [
  DeployedEnvironment,
  ...DeployedEnvironment[],
];

/**
 * Build the URL of the current page on another environment's domain.
 * Path, query string and hash are preserved; the hostname is swapped and the scheme is normalised
 * to https on the default port, so this also works from `http://localhost:3000`.
 *
 * Outside a browser (SSR/tests) there is no current page, so the target environment's root is
 * returned instead.
 */
export function buildEnvironmentUrl(target: DeployedEnvironment, currentHref?: string): string {
  const hostname = ENVIRONMENT_HOSTNAMES[target];
  const href = currentHref ?? (typeof window === 'undefined' ? null : window.location.href);
  if (!href) return `https://${hostname}${import.meta.env.BASE_URL}`;

  const url = new URL(href);
  url.protocol = 'https:';
  url.hostname = hostname;
  url.port = '';
  return url.toString();
}

/** Dev-only features are also available when running against localhost. */
export function isDevEnvironment(environment: AppEnvironment): boolean {
  return environment === 'dev' || environment === 'local';
}

export function getEnvironmentLabel(environment: AppEnvironment): EnvironmentContextValue['label'] {
  if (environment === 'local') return 'Local';
  if (environment === 'prod') return 'Prod';
  return 'Dev';
}

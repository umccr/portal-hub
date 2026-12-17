/**
 * The identity providers the sign-in page offers. Pure helpers, free of browser and Amplify imports
 * so they can be unit tested.
 *
 * The list comes from `VITE_COG_IDENTITY_PROVIDERS`: a JSON array in the deployed `/env.js`
 * (e.g. `["AAFTest"]`), or a comma-separated string when start.sh exports it as a Vite variable
 * locally. The names are the Cognito user pool's own (`AAFTest` today; `AAF` and `Google` later),
 * and the shared portal app client must allow each one.
 */

/** Provider names from a list, a JSON array string or a comma-separated string; trimmed, without blanks or repeats. */
export function parseIdentityProviders(raw: unknown): string[] {
  let values: unknown[] = [];
  if (Array.isArray(raw)) {
    values = raw as unknown[];
  } else if (typeof raw === 'string') {
    values = parseStringList(raw);
  }

  const names = values
    .filter((value): value is string => typeof value === 'string')
    .map((value) => value.trim())
    .filter((value) => value !== '');
  return [...new Set(names)];
}

function parseStringList(raw: string): unknown[] {
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed as unknown[];
    } catch {
      // Not JSON after all: fall through to the comma-separated form.
    }
  }
  return trimmed.split(',');
}

const PROVIDER_LABELS: Record<string, string> = {
  AAFTest: 'Sign in with AAF (test)',
  AAF: 'Sign in with AAF',
  Google: 'Sign in with Google',
};

/** The button text for a provider. */
export function providerLabel(name: string): string {
  return Object.hasOwn(PROVIDER_LABELS, name) ? PROVIDER_LABELS[name] : `Sign in with ${name}`;
}

/** The one button shown when no provider is configured: it opens Cognito's own chooser. */
export const CHOOSER_LABEL = 'Sign in';

/**
 * Amplify's `signInWithRedirect` provider for a name. `Google` is one of Amplify's built-in social
 * providers; every other name, such as AAF's OIDC providers, is a custom provider of the pool.
 */
export function redirectProvider(name: string): 'Google' | { custom: string } {
  return name === 'Google' ? 'Google' : { custom: name };
}

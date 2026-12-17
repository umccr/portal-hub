import { describe, expect, it } from 'vitest';
import { oauthRedirectUrl } from '../oauth-redirect';

describe('oauthRedirectUrl', () => {
  it('is the origin exactly as registered on the Cognito client: no path, no trailing slash', () => {
    expect(oauthRedirectUrl(new URL('https://portal.ccgcm.dev/'))).toBe('https://portal.ccgcm.dev');
    expect(oauthRedirectUrl(new URL('http://localhost:3000/'))).toBe('http://localhost:3000');
  });

  it('ignores the current page, so a deep link still returns to the registered root', () => {
    const url = new URL('https://portal.ccgcm.dev/auth/signin?next=%2F#top');
    const redirect = oauthRedirectUrl(url);

    expect(redirect).toBe(url.origin);
    expect(redirect.endsWith('/')).toBe(false);
  });
});

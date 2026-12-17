/**
 * Where Cognito returns the user after sign-in and sign-out: this site's origin, with no path and no
 * trailing slash, e.g. `https://portal.ccgcm.dev` or `http://localhost:3000`.
 *
 * Why exactly this string:
 * - Cognito compares `redirect_uri` with the app client's registered callback and logout URLs
 *   **character for character**. The registered root URLs have no trailing slash, so
 *   `https://portal.ccgcm.dev/` (what `origin + BASE_URL` would give) is rejected with
 *   `redirect_mismatch`. `location.origin` never ends in a slash.
 * - This app owns the site root, so it returns to the root. Every portal app on this origin shares
 *   one public app client, and each returns to its own path (curation to `/curation/`); a user who
 *   signs in here keeps the session when they open `/curation/`.
 * - It is derived from the page rather than configured, so the same build works on localhost and
 *   on every deployed hostname without any per-environment setting.
 *
 * Changing it means registering the new URL on the Cognito app client first.
 */
export function oauthRedirectUrl(location: Pick<Location, 'origin'>): string {
  return location.origin;
}

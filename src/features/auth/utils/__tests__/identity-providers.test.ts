import { describe, expect, it } from 'vitest';
import {
  CHOOSER_LABEL,
  parseIdentityProviders,
  providerLabel,
  redirectProvider,
} from '../identity-providers';

describe('parseIdentityProviders', () => {
  it('takes the JSON array env.js carries', () => {
    expect(parseIdentityProviders(['AAFTest'])).toEqual(['AAFTest']);
    expect(parseIdentityProviders(['AAF', 'Google'])).toEqual(['AAF', 'Google']);
  });

  it('takes the comma-separated string a local Vite variable carries', () => {
    expect(parseIdentityProviders('AAFTest')).toEqual(['AAFTest']);
    expect(parseIdentityProviders('AAF, Google')).toEqual(['AAF', 'Google']);
  });

  it('takes a JSON array that arrives as a string', () => {
    expect(parseIdentityProviders('["AAFTest","Google"]')).toEqual(['AAFTest', 'Google']);
  });

  it('is empty when the setting is absent or blank', () => {
    expect(parseIdentityProviders(undefined)).toEqual([]);
    expect(parseIdentityProviders(null)).toEqual([]);
    expect(parseIdentityProviders('')).toEqual([]);
    expect(parseIdentityProviders([])).toEqual([]);
  });

  it('trims, and drops blanks, repeats and non-strings', () => {
    expect(parseIdentityProviders(' AAFTest ,, AAFTest ,Google ')).toEqual(['AAFTest', 'Google']);
    expect(parseIdentityProviders(['AAFTest', 7, null, ' '])).toEqual(['AAFTest']);
  });
});

describe('providerLabel', () => {
  it('names the known providers', () => {
    expect(providerLabel('AAFTest')).toBe('Sign in with AAF (test)');
    expect(providerLabel('AAF')).toBe('Sign in with AAF');
    expect(providerLabel('Google')).toBe('Sign in with Google');
  });

  it('falls back to the provider name', () => {
    expect(providerLabel('Okta')).toBe('Sign in with Okta');
    expect(providerLabel('toString')).toBe('Sign in with toString');
  });

  it('labels the no-provider button plainly', () => {
    expect(CHOOSER_LABEL).toBe('Sign in');
  });
});

describe('redirectProvider', () => {
  it('passes Google as the built-in social provider and anything else as custom', () => {
    expect(redirectProvider('Google')).toBe('Google');
    expect(redirectProvider('AAFTest')).toEqual({ custom: 'AAFTest' });
  });
});

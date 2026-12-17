import { describe, expect, it } from 'vitest';
import {
  DEPLOYED_ENVIRONMENTS,
  ENVIRONMENT_HOSTNAMES,
  buildEnvironmentUrl,
  getEnvironmentLabel,
  isDevEnvironment,
  resolveEnvironmentFromHostname,
} from '../environment-resolver';

describe('resolveEnvironmentFromHostname', () => {
  it('resolves local hostnames', () => {
    expect(resolveEnvironmentFromHostname('localhost')).toBe('local');
    expect(resolveEnvironmentFromHostname('127.0.0.1')).toBe('local');
    expect(resolveEnvironmentFromHostname('[::1]')).toBe('local');
  });

  it('resolves the dev portal', () => {
    expect(resolveEnvironmentFromHostname('portal.ccgcm.dev')).toBe('dev');
  });

  it('resolves the prod portal', () => {
    expect(resolveEnvironmentFromHostname('portal.ccgcm.org')).toBe('prod');
  });

  it('defaults to dev for unknown hostnames, never prod', () => {
    expect(resolveEnvironmentFromHostname('example.com')).toBe('dev');
    expect(resolveEnvironmentFromHostname('portal.ccgcm.org.example.com')).toBe('dev');
  });
});

describe('ENVIRONMENT_HOSTNAMES', () => {
  it('maps each deployed environment to its portal hostname', () => {
    expect(ENVIRONMENT_HOSTNAMES).toEqual({
      dev: 'portal.ccgcm.dev',
      prod: 'portal.ccgcm.org',
    });
    expect(DEPLOYED_ENVIRONMENTS).toEqual(['dev', 'prod']);
  });
});

describe('buildEnvironmentUrl', () => {
  it('swaps only the hostname, preserving path, query and hash', () => {
    expect(buildEnvironmentUrl('prod', 'https://portal.ccgcm.dev/?tab=apps#lims')).toBe(
      'https://portal.ccgcm.org/?tab=apps#lims'
    );
  });

  it('upgrades the local dev server to https on the default port', () => {
    expect(buildEnvironmentUrl('dev', 'http://localhost:3000/')).toBe('https://portal.ccgcm.dev/');
  });

  it('falls back to the environment root without a current page', () => {
    expect(buildEnvironmentUrl('dev')).toBe(`https://portal.ccgcm.dev${import.meta.env.BASE_URL}`);
  });
});

describe('isDevEnvironment', () => {
  it('treats local as dev so dev-only features stay available on localhost', () => {
    expect(isDevEnvironment('local')).toBe(true);
    expect(isDevEnvironment('dev')).toBe(true);
    expect(isDevEnvironment('prod')).toBe(false);
  });
});

describe('getEnvironmentLabel', () => {
  it('returns the friendly label for each environment', () => {
    expect(getEnvironmentLabel('local')).toBe('Local');
    expect(getEnvironmentLabel('dev')).toBe('Dev');
    expect(getEnvironmentLabel('prod')).toBe('Prod');
  });
});

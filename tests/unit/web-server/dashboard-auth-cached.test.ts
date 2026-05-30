import { afterEach, describe, expect, it } from 'bun:test';
import {
  isDashboardAuthEnabledCached,
  invalidateConfigCache,
} from '../../../src/config/config-loader-facade';
import { resolveSecureCookieFlag } from '../../../src/web-server/middleware/auth-middleware';

describe('isDashboardAuthEnabledCached', () => {
  const original = process.env.CCS_DASHBOARD_AUTH_ENABLED;
  afterEach(() => {
    if (original === undefined) delete process.env.CCS_DASHBOARD_AUTH_ENABLED;
    else process.env.CCS_DASHBOARD_AUTH_ENABLED = original;
    invalidateConfigCache();
  });

  it('honors the env override without reading config', () => {
    process.env.CCS_DASHBOARD_AUTH_ENABLED = 'true';
    expect(isDashboardAuthEnabledCached()).toBe(true);
    process.env.CCS_DASHBOARD_AUTH_ENABLED = '0';
    expect(isDashboardAuthEnabledCached()).toBe(false);
  });

  it('returns a boolean when no env override is set', () => {
    delete process.env.CCS_DASHBOARD_AUTH_ENABLED;
    expect(typeof isDashboardAuthEnabledCached()).toBe('boolean');
  });
});

describe('resolveSecureCookieFlag', () => {
  const original = process.env.CCS_DASHBOARD_SECURE_COOKIES;
  afterEach(() => {
    if (original === undefined) delete process.env.CCS_DASHBOARD_SECURE_COOKIES;
    else process.env.CCS_DASHBOARD_SECURE_COOKIES = original;
  });
  it('defaults to false (plain HTTP local dashboard)', () => {
    delete process.env.CCS_DASHBOARD_SECURE_COOKIES;
    expect(resolveSecureCookieFlag()).toBe(false);
  });
  it('is true only when explicitly opted in for TLS-fronted deployments', () => {
    process.env.CCS_DASHBOARD_SECURE_COOKIES = '1';
    expect(resolveSecureCookieFlag()).toBe(true);
    process.env.CCS_DASHBOARD_SECURE_COOKIES = 'true';
    expect(resolveSecureCookieFlag()).toBe(true);
    process.env.CCS_DASHBOARD_SECURE_COOKIES = '0';
    expect(resolveSecureCookieFlag()).toBe(false);
  });
});

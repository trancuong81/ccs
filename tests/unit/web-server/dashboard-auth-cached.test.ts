import { afterEach, describe, expect, it } from 'bun:test';
import {
  isDashboardAuthEnabledCached,
  invalidateConfigCache,
} from '../../../src/config/config-loader-facade';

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

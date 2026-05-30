import { describe, expect, it, beforeEach, afterEach } from 'bun:test';
import { expandPath } from '../helpers';

describe('expandPath unset env warning', () => {
  const warnings: string[] = [];
  let originalWarn: typeof console.warn;

  beforeEach(() => {
    warnings.length = 0;
    originalWarn = console.warn;
    console.warn = (...args: unknown[]) => {
      warnings.push(args.map(String).join(' '));
    };
    delete process.env.CCS_TEST_UNSET_VAR;
  });

  afterEach(() => {
    console.warn = originalWarn;
  });

  it('warns when a referenced env var is unset and substitutes empty string', () => {
    const result = expandPath('/base/${CCS_TEST_UNSET_VAR}/x');
    expect(result).toBe('/base/x'); // path.normalize collapses the //
    expect(warnings.some((w) => w.includes('CCS_TEST_UNSET_VAR'))).toBe(true);
  });

  it('does not warn when env var is set', () => {
    process.env.CCS_TEST_UNSET_VAR = 'val';
    const result = expandPath('/base/${CCS_TEST_UNSET_VAR}/x');
    expect(result).toBe('/base/val/x');
    expect(warnings.some((w) => w.includes('CCS_TEST_UNSET_VAR'))).toBe(false);
    delete process.env.CCS_TEST_UNSET_VAR;
  });
});

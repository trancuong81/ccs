import { describe, expect, it, beforeEach, afterEach } from 'bun:test';
import { warnInsecureTls, __resetInsecureTlsWarnings } from '../insecure-tls-warning';

describe('warnInsecureTls', () => {
  const warnings: string[] = [];
  let originalWarn: typeof console.warn;
  beforeEach(() => {
    warnings.length = 0;
    originalWarn = console.warn;
    console.warn = (...a: unknown[]) => {
      warnings.push(a.map(String).join(' '));
    };
    __resetInsecureTlsWarnings();
  });
  afterEach(() => {
    console.warn = originalWarn;
  });

  it('warns once per host', () => {
    warnInsecureTls('proxy.example.com');
    warnInsecureTls('proxy.example.com');
    expect(warnings.length).toBe(1);
    expect(warnings[0]).toContain('proxy.example.com');
    expect(warnings[0]).toContain('[!]');
  });
  it('warns again for a different host', () => {
    warnInsecureTls('a.example.com');
    warnInsecureTls('b.example.com');
    expect(warnings.length).toBe(2);
  });
});

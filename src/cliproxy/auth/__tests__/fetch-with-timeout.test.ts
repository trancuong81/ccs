// src/cliproxy/auth/__tests__/fetch-with-timeout.test.ts
import { describe, expect, it } from 'bun:test';
import { fetchWithTimeout } from '../fetch-with-timeout';

describe('fetchWithTimeout', () => {
  it('aborts a request that exceeds the timeout', async () => {
    // TEST-NET-1 non-routable host + tiny timeout -> abort/connect error
    await expect(fetchWithTimeout('http://192.0.2.1:81/never', {}, 50)).rejects.toThrow();
  });
  it('is a function', () => {
    expect(typeof fetchWithTimeout).toBe('function');
  });
});

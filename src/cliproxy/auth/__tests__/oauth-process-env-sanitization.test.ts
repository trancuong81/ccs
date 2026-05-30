// src/cliproxy/auth/__tests__/oauth-process-env-sanitization.test.ts
import { describe, expect, it } from 'bun:test';
import { buildChildEnv } from '../oauth-process';

describe('buildChildEnv', () => {
  it('omits GITLAB_PERSONAL_ACCESS_TOKEN', () => {
    const parent = {
      PATH: '/usr/bin',
      GITLAB_PERSONAL_ACCESS_TOKEN: 'glpat-secret',
    } as NodeJS.ProcessEnv;
    const env = buildChildEnv(parent, '/tmp/tokendir');
    expect(env.GITLAB_PERSONAL_ACCESS_TOKEN).toBeUndefined();
    expect(env.CLI_PROXY_AUTH_DIR).toBe('/tmp/tokendir');
    expect(env.PATH).toBe('/usr/bin');
  });
});

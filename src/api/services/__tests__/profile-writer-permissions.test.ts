import { describe, expect, it, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

describe('profile-writer secret file permissions', () => {
  let home: string;
  let prevHome: string | undefined;
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'ccs-home-'));
    prevHome = process.env.CCS_HOME;
    process.env.CCS_HOME = home;
  });
  afterEach(() => {
    if (prevHome === undefined) delete process.env.CCS_HOME;
    else process.env.CCS_HOME = prevHome;
    fs.rmSync(home, { recursive: true, force: true });
  });

  it('writes settings files with 0600 and ccsDir with 0700', async () => {
    if (process.platform === 'win32') return; // POSIX modes only
    const mod = await import('../profile-writer');
    // Proxy-mode profile: apiKey does NOT start with 'sk-ant-' so the settings
    // file embeds ANTHROPIC_AUTH_TOKEN (a secret) and must be 0600.
    const result = mod.createApiProfile('tmptest', 'https://proxy.example/v1', 'tok-secret-123', {
      default: 'm',
      opus: 'm',
      sonnet: 'm',
      haiku: 'm',
    });
    expect(result.success).toBe(true);

    const ccsDir = path.join(home, '.ccs');
    const settingsPath = path.join(ccsDir, 'tmptest.settings.json');
    expect(fs.existsSync(settingsPath)).toBe(true);
    expect(fs.statSync(settingsPath).mode & 0o777).toBe(0o600);
    expect(fs.statSync(ccsDir).mode & 0o777).toBe(0o700);
  });
});

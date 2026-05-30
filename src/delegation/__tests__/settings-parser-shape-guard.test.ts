import { describe, expect, it, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { SettingsParser } from '../settings-parser';

describe('SettingsParser shape guard', () => {
  let dir: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ccs-settings-'));
    fs.mkdirSync(path.join(dir, '.claude'), { recursive: true });
  });
  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('ignores a settings file whose JSON is an array (not an object)', () => {
    fs.writeFileSync(path.join(dir, '.claude', 'settings.json'), '["not", "an", "object"]');
    const result = SettingsParser.parseToolRestrictions(dir);
    expect(result.allowedTools).toEqual([]);
    expect(result.disallowedTools).toEqual([]);
  });

  it('still reads a valid object settings file', () => {
    fs.writeFileSync(
      path.join(dir, '.claude', 'settings.json'),
      JSON.stringify({ permissions: { allow: ['Bash'], deny: ['Write'] } })
    );
    const result = SettingsParser.parseToolRestrictions(dir);
    expect(result.allowedTools).toContain('Bash');
    expect(result.disallowedTools).toContain('Write');
  });
});

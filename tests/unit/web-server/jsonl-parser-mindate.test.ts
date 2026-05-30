import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { scanProjectsDirectory } from '../../../src/web-server/jsonl-parser';

describe('scanProjectsDirectory minDate file-level skip', () => {
  let projectsDir = '';

  beforeEach(() => {
    projectsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ccs-jsonl-mindate-'));
  });
  afterEach(() => {
    if (projectsDir && fs.existsSync(projectsDir)) {
      fs.rmSync(projectsDir, { recursive: true, force: true });
    }
  });

  function writeProjectFile(name: string, line: object, mtime: Date): string {
    const projDir = path.join(projectsDir, name);
    fs.mkdirSync(projDir, { recursive: true });
    const file = path.join(projDir, 'session.jsonl');
    fs.writeFileSync(file, JSON.stringify(line) + '\n');
    fs.utimesSync(file, mtime, mtime);
    return file;
  }

  const assistantLine = (ts: string) => ({
    type: 'assistant',
    sessionId: 's1',
    timestamp: ts,
    message: { model: 'claude', usage: { input_tokens: 1, output_tokens: 2 } },
  });

  it('skips files whose mtime predates minDate', async () => {
    const oldDate = new Date('2020-01-01T00:00:00.000Z');
    const recentDate = new Date('2026-05-29T00:00:00.000Z');
    writeProjectFile('-old', assistantLine('2020-01-01T00:00:00.000Z'), oldDate);
    writeProjectFile('-recent', assistantLine('2026-05-29T12:00:00.000Z'), recentDate);

    const entries = await scanProjectsDirectory({
      projectsDir,
      minDate: new Date('2026-05-01T00:00:00.000Z'),
    });
    expect(entries.length).toBe(1);
    expect(entries[0].timestamp).toBe('2026-05-29T12:00:00.000Z');
  });

  it('returns all entries when no minDate is given', async () => {
    writeProjectFile('-a', assistantLine('2026-05-29T12:00:00.000Z'), new Date('2026-05-29T00:00:00.000Z'));
    const entries = await scanProjectsDirectory({ projectsDir });
    expect(entries.length).toBe(1);
  });
});

/**
 * Tests for the update-notification opt-in preference gate.
 * preferences.update_notifications defaults to false (notification off);
 * the startup notification shows only when explicitly enabled.
 */

import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { runWithScopedConfigDir } from '../../../src/utils/config-manager';
import { mutateConfig, invalidateConfigCache } from '../../../src/config/config-loader-facade';
import { isUpdateNotificationEnabled } from '../../../src/utils/update-checker';

describe('isUpdateNotificationEnabled', () => {
  let tmp = '';

  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ccs-update-pref-'));
  });

  afterEach(() => {
    invalidateConfigCache();
    if (tmp && fs.existsSync(tmp)) {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('returns false by default (no preference set)', async () => {
    await runWithScopedConfigDir(tmp, () => {
      invalidateConfigCache();
      expect(isUpdateNotificationEnabled()).toBe(false);
    });
  });

  it('returns true only when explicitly enabled', async () => {
    await runWithScopedConfigDir(tmp, () => {
      mutateConfig((c) => {
        c.preferences = { ...(c.preferences ?? {}), update_notifications: true };
      });
      invalidateConfigCache();
      expect(isUpdateNotificationEnabled()).toBe(true);
    });
  });

  it('returns false when explicitly disabled', async () => {
    await runWithScopedConfigDir(tmp, () => {
      mutateConfig((c) => {
        c.preferences = { ...(c.preferences ?? {}), update_notifications: false };
      });
      invalidateConfigCache();
      expect(isUpdateNotificationEnabled()).toBe(false);
    });
  });
});

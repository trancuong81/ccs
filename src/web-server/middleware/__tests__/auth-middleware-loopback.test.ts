import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import type { NextFunction, Request, Response } from 'express';
import { authMiddleware } from '../auth-middleware';

function makeReq(remoteAddress: string, host: string, apiPath: string): Request {
  return {
    path: apiPath,
    headers: { host },
    socket: { remoteAddress },
    session: undefined,
  } as unknown as Request;
}
function makeRes() {
  const res = {} as Response & { statusCode?: number; body?: unknown };
  res.status = ((code: number) => {
    (res as { statusCode?: number }).statusCode = code;
    return res;
  }) as Response['status'];
  res.json = ((b: unknown) => {
    (res as { body?: unknown }).body = b;
    return res;
  }) as Response['json'];
  return res;
}

describe('authMiddleware loopback enforcement when auth disabled', () => {
  let prevAuthEnabled: string | undefined;

  beforeEach(() => {
    // Force the auth-disabled path deterministically via env precedence in
    // isDashboardAuthEnabledCached(). This avoids touching the real ~/.ccs.
    prevAuthEnabled = process.env.CCS_DASHBOARD_AUTH_ENABLED;
    process.env.CCS_DASHBOARD_AUTH_ENABLED = 'false';
  });

  afterEach(() => {
    if (prevAuthEnabled === undefined) {
      delete process.env.CCS_DASHBOARD_AUTH_ENABLED;
    } else {
      process.env.CCS_DASHBOARD_AUTH_ENABLED = prevAuthEnabled;
    }
  });

  it('rejects non-loopback /api with 403', () => {
    const req = makeReq('203.0.113.5', '203.0.113.5:8765', '/api/config');
    const res = makeRes();
    let nextCalled = false;
    authMiddleware(req, res, (() => {
      nextCalled = true;
    }) as NextFunction);
    expect(nextCalled).toBe(false);
    expect((res as { statusCode?: number }).statusCode).toBe(403);
  });
  it('allows loopback /api', () => {
    const req = makeReq('127.0.0.1', 'localhost:8765', '/api/config');
    const res = makeRes();
    let nextCalled = false;
    authMiddleware(req, res, (() => {
      nextCalled = true;
    }) as NextFunction);
    expect(nextCalled).toBe(true);
  });
  it('allows public health from any address', () => {
    const req = makeReq('203.0.113.5', '203.0.113.5:8765', '/api/health');
    const res = makeRes();
    let nextCalled = false;
    authMiddleware(req, res, (() => {
      nextCalled = true;
    }) as NextFunction);
    expect(nextCalled).toBe(true);
  });
});

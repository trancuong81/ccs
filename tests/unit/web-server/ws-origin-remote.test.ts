import { describe, expect, it } from 'bun:test';
import type { IncomingMessage } from 'http';
import { isDashboardWebSocketOriginAllowed } from '../../../src/web-server/middleware/auth-middleware';

function makeReq(headers: Record<string, string>, remoteAddress?: string): IncomingMessage {
  return {
    headers,
    socket: { remoteAddress },
  } as unknown as IncomingMessage;
}

describe('isDashboardWebSocketOriginAllowed - missing Origin', () => {
  it('allows missing Origin from loopback clients (local curl/scripts)', () => {
    expect(isDashboardWebSocketOriginAllowed(makeReq({ host: 'localhost:4000' }, '127.0.0.1'))).toBe(true);
  });
  it('rejects missing Origin from a remote (non-loopback) client', () => {
    expect(isDashboardWebSocketOriginAllowed(makeReq({ host: '192.168.1.5:4000' }, '192.168.1.42'))).toBe(false);
  });
  it('still allows matching same-origin requests', () => {
    expect(
      isDashboardWebSocketOriginAllowed(
        makeReq({ origin: 'http://localhost:4000', host: 'localhost:4000' }, '127.0.0.1')
      )
    ).toBe(true);
  });
});

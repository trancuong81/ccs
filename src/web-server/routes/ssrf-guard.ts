/**
 * SSRF guard for user-supplied proxy connection targets.
 * Blocks private / link-local / CGNAT IP literals while allowing loopback
 * (legitimate local-proxy testing) and public hosts. Hostnames are not
 * resolved here (no DNS in the request path); literal IPs are range-checked.
 */
import * as net from 'net';

export function isAllowedProxyProtocol(protocol: string | undefined): boolean {
  const p = (protocol || 'http').toLowerCase().replace(/:$/, '');
  return p === 'http' || p === 'https';
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    value = value * 256 + n;
  }
  return value >>> 0;
}

function isLoopbackLiteral(host: string): boolean {
  const h = host
    .trim()
    .replace(/^\[|\]$/g, '')
    .toLowerCase();
  if (h === '::1' || h === '::ffff:127.0.0.1') return true;
  const v4 = ipv4ToInt(h.replace(/^::ffff:/, ''));
  if (v4 !== null) return v4 >>> 24 === 127; // 127.0.0.0/8
  return false;
}

/**
 * True if the host is a private/link-local/CGNAT IP literal to block.
 * Loopback -> false (allowed). Non-IP hostname -> false (allowed).
 */
export function isBlockedSsrfHost(host: string | undefined): boolean {
  if (!host) return false;
  const h = host.trim().replace(/^\[|\]$/g, '');
  if (isLoopbackLiteral(h)) return false;

  const v4 = ipv4ToInt(h.replace(/^::ffff:/i, ''));
  if (v4 !== null) {
    const a = (v4 >>> 24) & 0xff;
    const b = (v4 >>> 16) & 0xff;
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 (incl. metadata)
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
    if (a === 0) return true; // 0.0.0.0/8
    return false;
  }

  if (net.isIPv6(h)) {
    const lower = h.toLowerCase();
    if (lower.startsWith('::ffff:')) return true; // hex-form IPv4-mapped (dotted handled above; loopback already allowed)
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true; // fc00::/7 ULA
    if (
      lower.startsWith('fe8') ||
      lower.startsWith('fe9') ||
      lower.startsWith('fea') ||
      lower.startsWith('feb')
    )
      return true; // fe80::/10
    return false;
  }

  return false; // hostname -> allowed
}

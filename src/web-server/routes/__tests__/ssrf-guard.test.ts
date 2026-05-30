import { describe, expect, it } from 'bun:test';
import { isBlockedSsrfHost, isAllowedProxyProtocol } from '../ssrf-guard';

describe('SSRF guard', () => {
  it('blocks private RFC1918 IPv4', () => {
    expect(isBlockedSsrfHost('10.0.0.5')).toBe(true);
    expect(isBlockedSsrfHost('172.16.4.1')).toBe(true);
    expect(isBlockedSsrfHost('192.168.1.1')).toBe(true);
  });
  it('blocks link-local / cloud metadata', () => {
    expect(isBlockedSsrfHost('169.254.169.254')).toBe(true);
  });
  it('blocks IPv4-mapped IPv6 in hex form', () => {
    expect(isBlockedSsrfHost('::ffff:c0a8:0101')).toBe(true); // 192.168.1.1 hex-mapped
    expect(isBlockedSsrfHost('::ffff:a9fe:a9fe')).toBe(true); // 169.254.169.254 (metadata) hex-mapped
  });
  it('blocks CGNAT range', () => {
    expect(isBlockedSsrfHost('100.64.0.1')).toBe(true);
  });
  it('allows loopback', () => {
    expect(isBlockedSsrfHost('127.0.0.1')).toBe(false);
    expect(isBlockedSsrfHost('::1')).toBe(false);
  });
  it('allows public IP and hostnames', () => {
    expect(isBlockedSsrfHost('1.2.3.4')).toBe(false);
    expect(isBlockedSsrfHost('proxy.example.com')).toBe(false);
  });
  it('restricts protocol to http/https', () => {
    expect(isAllowedProxyProtocol('http')).toBe(true);
    expect(isAllowedProxyProtocol('https')).toBe(true);
    expect(isAllowedProxyProtocol('file')).toBe(false);
    expect(isAllowedProxyProtocol('gopher')).toBe(false);
  });
});

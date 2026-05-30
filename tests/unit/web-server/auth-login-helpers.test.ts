import { describe, expect, it } from 'bun:test';
import { timingSafeEqual, isValidBcryptHash } from '../../../src/web-server/routes/auth-routes';

describe('timingSafeEqual', () => {
  it('returns true for identical strings', () => {
    expect(timingSafeEqual('admin', 'admin')).toBe(true);
  });
  it('returns false for different equal-length strings', () => {
    expect(timingSafeEqual('admin', 'admun')).toBe(false);
  });
  it('returns false for different-length strings without throwing', () => {
    expect(timingSafeEqual('a', 'abcdef')).toBe(false);
    expect(timingSafeEqual('abcdef', 'a')).toBe(false);
  });
  it('handles empty strings', () => {
    expect(timingSafeEqual('', '')).toBe(true);
    expect(timingSafeEqual('', 'x')).toBe(false);
  });
  it('handles unicode without length-based throw', () => {
    expect(timingSafeEqual('café', 'cafe')).toBe(false);
  });
});

describe('isValidBcryptHash', () => {
  it('accepts a valid $2b$ hash', () => {
    expect(isValidBcryptHash('$2b$10$' + 'a'.repeat(53))).toBe(true);
  });
  it('accepts $2a$ and $2y$ variants', () => {
    expect(isValidBcryptHash('$2a$12$' + 'b'.repeat(53))).toBe(true);
    expect(isValidBcryptHash('$2y$10$' + 'c'.repeat(53))).toBe(true);
  });
  it('rejects non-bcrypt strings', () => {
    expect(isValidBcryptHash('plaintext')).toBe(false);
    expect(isValidBcryptHash('')).toBe(false);
    expect(isValidBcryptHash('$2b$10$tooshort')).toBe(false);
  });
});

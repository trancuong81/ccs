/** One-time-per-host warning that TLS certificate verification is disabled. */
const warnedHosts = new Set<string>();

export function warnInsecureTls(host: string): void {
  const key = host || '(unknown)';
  if (warnedHosts.has(key)) return;
  warnedHosts.add(key);
  console.warn(
    `[!] TLS certificate verification is DISABLED for ${key} (self-signed/insecure mode). ` +
      `Connections to this host are vulnerable to interception.`
  );
}

/** Test-only: reset the dedupe set. */
export function __resetInsecureTlsWarnings(): void {
  warnedHosts.clear();
}

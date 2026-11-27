/**
 * The browser's localStorage, or null when it's blocked. Merely reading `window.localStorage`
 * throws a SecurityError when site data is blocked, so callers must go through this.
 */
export function safeLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

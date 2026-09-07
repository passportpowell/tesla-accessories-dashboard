import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
// Node 25 exposes an incomplete global localStorage without --localstorage-file.
// Unit tests use an isolated Storage implementation; Playwright tests real browser persistence.
const values = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => values.get(k) ?? null,
  setItem: (k: string, v: string) => values.set(k, String(v)),
  removeItem: (k: string) => values.delete(k),
  clear: () => values.clear(),
  key: (i: number) => [...values.keys()][i] ?? null,
  get length() {
    return values.size;
  },
});

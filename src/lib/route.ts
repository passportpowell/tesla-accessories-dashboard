export const fallbackPage = 'Garage';

/** Reads a page name from a location hash. Never throws; unknown or malformed hashes return the Garage. */
export function parseRoute(hash: string, pages: readonly string[]): string {
  let name: string;
  try {
    name = decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return fallbackPage;
  }
  return pages.includes(name) ? name : fallbackPage;
}

export function routeHash(page: string) {
  return '#' + encodeURIComponent(page);
}

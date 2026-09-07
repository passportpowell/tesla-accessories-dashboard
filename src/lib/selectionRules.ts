import type { Product } from './model';
// Occupied fitting positions, rather than broad shopping categories. Bundles can
// occupy several positions; independent accessories can share a category.
export function selectionSlots(p: Product): string[] {
  const c = p.category,
    n = Number(p.id.split('--')[1]);
  const own = () => [p.id];
  const slot = (key: string) => [`${c}:${key}`];
  switch (c) {
    case 'WHEEL COVERS':
      return n <= 2 ? ['wheel-design'] : own();
    case 'ACTUAL REPLACEMENT WHEELS':
      return ['wheel-design'];
    case 'PHYSICAL CONTROLS / S3XY ECOSYSTEM':
      return n === 5
        ? ['ambient-bsm-strip']
        : n === 6 || n === 7
          ? ['under-screen-control-bar']
          : n === 2 || n === 8
            ? slot('buttons')
            : own();
    case 'BLIND-SPOT MONITORING':
      return n === 2 || n === 6 ? ['ambient-bsm-strip'] : own();
    case 'PERFORMANCE / VEHICLE CONTROL':
      return own();
    case 'INFOTAINMENT / CARPLAY / DATA':
      return [1, 2, 3].includes(n)
        ? slot('carplay')
        : n >= 8
          ? slot('dashcam')
          : own();
    case 'SENTRY / USB STORAGE':
      return n === 1
        ? ['sentry-ssd', 'sentry-hub']
        : n === 4
          ? ['sentry-ssd']
          : ['sentry-hub'];
    case 'PHONE MOUNTS':
      return slot(n === 7 ? 'door' : 'dashboard');
    case 'CABIN POWER / CHARGING HUBS':
      return n === 2 || n === 3 ? slot('console-hub') : own();
    case 'FULL SEAT PROTECTION':
      return n <= 2 ? slot('seat-covers') : own();
    case 'FLOOR MATS / FULL LINERS':
      return n === 6 ? slot('trim-protection') : slot('floor');
    case 'CENTRE-CONSOLE ORGANISATION':
      return n <= 6 ? slot('trays') : own();
    case 'HIDDEN / CABIN STORAGE':
      return n === 1 || n === 3
        ? slot('armrest-storage')
        : n === 7 || n === 8
          ? slot('armrest-cover')
          : n >= 9 && n <= 11
            ? slot('sunglasses')
            : own();
    case 'WINDSHIELD / SIDE-WINDOW SUN PROTECTION':
      return slot(n === 1 || n === 3 ? 'windshield' : 'side-windows');
    case 'DOOR-SILL PROTECTION / LIGHTING':
      return n === 4 ? slot('armrest') : slot('sill');
    case 'TRUNK REFRIGERATORS':
      return slot(n === 3 ? 'sub-trunk' : 'left-cubby');
    case 'TRUNK ORGANISATION':
      return n === 5
        ? slot('hook')
        : n === 3
          ? slot('cargo-organiser')
          : ['trunk-left-bin', 'trunk-right-bin'];
    case 'TRUNK SILL / REAR BUMPER PROTECTION':
      return n === 1
        ? ['trunk-sill', 'rear-bumper']
        : n === 3
          ? ['rear-bumper']
          : ['trunk-sill'];
    case 'OTHER REAR-PASSENGER ACCESSORIES':
      return own();
    case 'INTERIOR / EXTERIOR COSMETIC TRIM':
      return own();
    case 'CAMERA PROTECTION / PRIVACY':
      return n <= 2 ? slot('front-camera') : own();
    case 'INTERIOR CLEANING / PROTECTION':
      return [1, 3, 4].includes(n)
        ? slot('cleaner')
        : n === 5 || n === 6
          ? slot('screen-cleaner')
          : own();
    case 'EXTERIOR CLEANING':
      return n === 2 || n === 3 ? slot('waterless-wash') : own();
    case 'JACKING / INSTALLATION TOOLS':
      return n <= 2 ? slot('pucks') : n <= 4 ? slot('pry-wedges') : own();
    case 'EMERGENCY EQUIPMENT':
    case 'CONNECTIVITY / STARLINK':
    case 'MISCELLANEOUS':
      return own();
    case 'UK MOBILE / HOME CHARGING':
      return slot(n === 1 ? 'mobile' : 'home');
    default:
      return [c];
  }
}
export function competingSelections(a: Product, b: Product) {
  return (
    a.id !== b.id &&
    selectionSlots(a).some((slot) => selectionSlots(b).includes(slot))
  );
}

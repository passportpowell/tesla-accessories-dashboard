import type { Product } from './model';

export type VehicleScene =
  | 'exterior'
  | 'front'
  | 'rear'
  | 'interior'
  | 'frunk'
  | 'trunk'
  | 'doors'
  | 'roof'
  | 'camping'
  | 'interior-door'
  | 'rear-cabin'
  | 'storage';
export const vehicleViews = [
  'Exterior side',
  'Front',
  'Rear',
  'Cabin/interior',
  'Dashboard/centre screen',
  'Interior door',
  'Rear seats',
  'Open storage',
  'Doors',
  'Roof',
  'Roof rack',
  'Wheels',
  'Frunk',
  'Boot and sub-trunk',
  'Camping',
];
export function sceneForView(view: string): VehicleScene {
  return (
    (
      {
        Front: 'front',
        Rear: 'rear',
        'Cabin/interior': 'interior',
        'Dashboard/centre screen': 'interior',
        'Interior door': 'interior-door',
        'Rear seats': 'rear-cabin',
        'Open storage': 'storage',
        Doors: 'doors',
        Roof: 'roof',
        Frunk: 'frunk',
        'Boot and sub-trunk': 'trunk',
        Camping: 'camping',
      } as Record<string, VehicleScene>
    )[view] || 'exterior'
  );
}
export function fittingView(p: Product): string {
  if(p.id==='interior-exterior-cosmetic-trim--2')return 'Exterior side';
  if(p.id==='hidden-cabin-storage--3')return 'Open storage';
  if(p.id==='hidden-cabin-storage--9')return 'Dashboard/centre screen';
  const c = p.category,
    n = p.name;
  if (c === 'GARAGE') return 'Exterior side';
  if (/under-seat/i.test(n)) return 'Rear seats';
  if (/hidden storage box|under[- ]armrest/i.test(n)) return 'Open storage';
  if (/touch-up pen/i.test(n)) return 'Boot and sub-trunk';
  if (
    /rear-armrest|rear passenger|rear-passenger/i.test(n) ||
    c === 'REAR-PASSENGER DISPLAY' ||
    c === 'REAR-PASSENGER DISPLAYS' ||
    c === 'OTHER REAR-PASSENGER ACCESSORIES'
  )
    return 'Rear seats';
  if (
    /glovebox|under armrest|secret storage|centre-console tray|centre-console trays/i.test(
      n,
    )
  )
    return 'Open storage';
  if (c === 'CAMPING MATTRESSES') return 'Camping';
  if (c === 'PANORAMIC-ROOF SUNSHADES') return 'Roof';
  if (c === 'ROOF RACK') return 'Roof rack';
  if (c === 'MIRROR CAPS' || /side-camera|charge-port|emblem/i.test(n))
    return 'Exterior side';
  if (
    c === 'PERSONALISED PUDDLE LIGHTS' ||
    c === 'DOOR WARNING LIGHTS' ||
    /door-sill|sill-door|floodlights/i.test(n)
  )
    return 'Doors';
  if (
    /phone door mount|door-pocket|door-armrest|window sunshades|BSM replacement mirrors|wall door protector/i.test(
      n,
    )
  )
    return 'Interior door';
  if (c === 'HVAC / UPPER AIR-INTAKE PROTECTION' || p.carArea === 'Frunk')
    return 'Frunk';
  if (c === 'WINDSHIELD / SIDE-WINDOW SUN PROTECTION') return 'Cabin/interior';
  if (
    /dashboard|steering-wheel|charging-area|pedal covers|carbon-fibre interior/i.test(
      n,
    )
  )
    return 'Dashboard/centre screen';
  if (/rear-armrest|A-pillar/i.test(n)) return 'Cabin/interior';
  if (
    p.carArea === 'Boot' ||
    /TYRE INFLATORS|JACKING \/ INSTALLATION TOOLS/.test(c)
  )
    return 'Boot and sub-trunk';
  if (p.carArea === 'Wheels') return 'Wheels';
  if (p.carArea === 'Dashboard') return 'Dashboard/centre screen';
  if (p.carArea === 'Cabin') return 'Cabin/interior';
  if (p.carArea === 'Front') return 'Front';
  if (p.carArea === 'Rear') return 'Rear';
  return p.carArea === 'Doors' ? 'Interior door' : 'Exterior side';
}
export function visibleInScene(p: Product, scene: VehicleScene): boolean {
  const target = fittingView(p);
  if (sceneForView(target) === scene) return true;
  if (scene === 'exterior')
    return target === 'Wheels' || p.category === 'SPOILERS';
  if (scene === 'rear-cabin')
    return /FULL SEAT PROTECTION|NECK PILLOWS|WORK \/ FOOD TRAYS|WINDSHIELD \/ SIDE-WINDOW/.test(
      p.category,
    );
  if (scene === 'storage')
    return /CENTRE-CONSOLE ORGANISATION|HIDDEN \/ CABIN STORAGE/.test(
      p.category,
    );
  if (scene === 'interior')
    return (
      ['Rear seats', 'Open storage'].includes(target) ||
      (target === 'Interior door' && p.category === 'PHONE MOUNTS')
    );
  return false;
}
export function productsForScene(items: Product[], scene: VehicleScene) {
  return items.filter((p) => visibleInScene(p, scene));
}
export function productsForView(items: Product[], view: string) {
  if (view === 'Wheels')
    return items.filter((p) => fittingView(p) === 'Wheels');
  if (view === 'Roof rack')
    return items.filter((p) => p.category === 'ROOF RACK');
  if (view === 'Dashboard/centre screen')
    return items.filter((p) => fittingView(p) === view);
  return productsForScene(items, sceneForView(view));
}
export function previewViewForProduct(p: Product, current = '') {
  if (current && productsForView([p], current).length) return current;
  return fittingView(p);
}
export function areaForView(view: string) {
  return (
    (
      {
        'Exterior side': 'Exterior',
        'Cabin/interior': 'Cabin',
        'Dashboard/centre screen': 'Dashboard',
        'Interior door': 'Interior door',
        'Boot and sub-trunk': 'Boot',
      } as Record<string, string>
    )[view] || view
  );
}
export function viewForArea(area: string) {
  return (
    (
      {
        Exterior: 'Exterior side',
        Cabin: 'Cabin/interior',
        Dashboard: 'Dashboard/centre screen',
        Boot: 'Boot and sub-trunk',
        Charging: 'Exterior side',
      } as Record<string, string>
    )[area] || area
  );
}
export function categoryLabel(category: string) {
  return category
    .toLowerCase()
    .replace(/(^|[ /-])\w/g, (c) => c.toUpperCase())
    .replace(/S3xy/g, 'S3XY')
    .replace(/Usb/g, 'USB')
    .replace(/Hvac/g, 'HVAC');
}

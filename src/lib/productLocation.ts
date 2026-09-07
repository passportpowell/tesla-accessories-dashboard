import type { Product } from './model';
import type { VehicleScene } from './vehiclePlacement';
export type FittingLocation = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
};
export function productLocation(
  p: Product,
  scene: VehicleScene,
): FittingLocation {
  const n = (p.name + ' ' + p.category).toLowerCase();
  const at = (label: string, x: number, y: number, w = 16, h = 15) => ({
    label,
    x,
    y,
    w,
    h,
  });
  if(p.category==='GARAGE')return at('Garage wall beside the open door',94,47,10,35);
  if(p.category==='UK MOBILE / HOME CHARGING')return /wall|home|autel/i.test(p.name)?at('Home wall-mounted charging equipment',94,34,10,32):at('Charging connector at the rear quarter port',85,43,12,15);
  if(p.category==='CONNECTIVITY / STARLINK')return at('Portable antenna / power equipment outside the cabin',62,21,27,17);
  if(p.category==='TRUNK LIGHTING')return at('Boot opening seal and upper loading light',50,45,61,75);
  if(p.category==='TRUNK / CARGO LINERS')return at('Cargo floor and rear seat-back protection',50,64,49,39);
  if(p.category==='FRUNK OPENING / CLOSING')return at('Bonnet latch and powered opening struts',50,30,52,40);
  if(p.category==='HVAC / UPPER AIR-INTAKE PROTECTION')return at('Upper air-intake beneath the bonnet cowl',50,40,47,11);
  if (scene === 'storage')
    return /glove|usb|sentry/i.test(n)
      ? at('Inside the open glovebox', 36, 51, 38, 33)
      : at('Inside the open centre console / armrest', 89, 45, 20, 30);
  if (scene === 'rear-cabin' && /under-seat/i.test(n)) return at('Beneath the rear passenger seat / footwell',31,88,31,20);
  if (scene === 'rear-cabin')
    return /armrest|cupholder/.test(n)
      ? at('Rear centre armrest and cupholders', 50, 56, 16, 20)
      : /display|charging|vent|dock/.test(n)
        ? at('Rear face of the centre console', 50, 94, 18, 12)
        : /window|shade/.test(n)
          ? at('Rear side windows', 18, 28, 30, 23)
          : at('Rear passenger seats', 50, 55, 51, 57);
  if (scene === 'interior') {
    if (/sunglasses|visor/.test(n))return at('Sun visor / overhead glasses storage',26,16,27,16);
    if (/rubbish|trash/.test(n))return at('Lower console / passenger footwell storage',39,76,18,25);
    if (/sentry|ssd/.test(n))return at('Glovebox USB storage connection',28,48,29,17);
    if (/pedal/.test(n))
      return at('Driver footwell: accelerator and brake', 66, 70, 14, 13);
    if (/steering|stalk/.test(n))
      return at('Steering wheel and column', 73, 44, 23, 40);
    if (/dashcam/.test(n))
      return at('Windscreen, beside the rear-view mirror', 55, 12, 9, 18);
    if (/ctrl-bar|shortcut buttons|under.screen/.test(n))
      return at('Directly below the centre screen', 50, 53, 22, 8);
    if (/swivel|main.screen|screen protection/.test(n))
      return at('Centre-screen mounting bracket', 50, 40, 21, 25);
    if (/glove/.test(n))
      return at('Passenger glovebox — open storage view', 28, 49, 29, 17);
    if (/charging|console|armrest|knob|hub/.test(n))
      return at('Centre console and armrest', 49, 73, 18, 32);
    if (/tray|desk/.test(n))
      return at('Front passenger work surface', 29, 71, 30, 22);
    if (/seat|neck|cushion/.test(n))
      return at('Seat upholstery and headrests', 26, 87, 30, 23);
    if (/shade|window/.test(n))
      return at('Windscreen and cabin windows', 47, 19, 70, 29);
    if (/floor/.test(n)) return at('Front footwells', 30, 71, 30, 30);
    return at('Dashboard and driver controls', 71, 36, 32, 20);
  }
  if (scene === 'interior-door')
    return at('Inner door trim and armrest', 43, 54, 45, 35);
  if (scene === 'trunk')
    return /sill|bumper/.test(n)
      ? at('Boot loading sill / bumper edge', 50, 88, 61, 8)
      : /hook/.test(n)
        ? at('Cargo side-wall grocery hook', 28, 48, 9, 16)
        : /\bbins?\b|cubby|cubbies|16l/.test(n)
          ? at('Recessed side cubby', 27, 71, 12, 27)
          : at('Cargo floor and sub-trunk', 50, 69, 49, 31);
  if (scene === 'frunk') return at('Inside the open frunk', 50, 62, 57, 31);
  if (scene === 'roof')
    return at('Inside the panoramic glass roof', 50, 45, 67, 58);
  if (scene === 'camping')
    return at('Sleeping area with the rear seats folded', 50, 64, 60, 49);
  if (scene === 'doors')
    return /puddle/.test(n)
      ? at('Below the open door, projected onto the ground', 71, 87, 24, 14)
      : at('Open door edge and inner trim', 73, 64, 25, 38);
  if (scene === 'front')
    return at('Front bumper / lower grille', 50, 74, 40, 15);
  if (scene === 'rear') return at('Rear tailgate / bumper', 50, 62, 49, 32);
  if (/mirror/.test(n)) return at('Exterior mirror cap', 56, 40, 10, 9);
  if (/roof/.test(n))
    return at('Exterior roof mounting points', 59, 27, 31, 12);
  if (/wheel|rim|mud/.test(n))
    return at('Wheel, rim and wheel arch', 40, 72, 20, 28);
  return at('Exterior body panel', 60, 55, 25, 23);
}

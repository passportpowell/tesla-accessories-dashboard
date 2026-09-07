import type { VehicleScene } from './vehiclePlacement';
export {
  sceneForView,
  productsForScene,
  previewViewForProduct,
} from './vehiclePlacement';
export type Scene = VehicleScene;
// These are empty vehicle navigation scenes. Accessory images come ONLY from
// individually audited supplier photographs, never generated category layers.
export const sceneImages: Record<Scene, string> = {
  'rear-cabin': '/vehicle/v5/rear-cabin.webp',
  storage: '/vehicle/v5/open-storage.webp',
  exterior: '/vehicle/exterior-base.webp',
  front: '/vehicle/front-base.webp',
  rear: '/vehicle/rear-base.webp',
  interior: '/vehicle/interior-base.webp',
  frunk: '/vehicle/frunk-base.webp',
  trunk: '/vehicle/v4/trunk-clean.webp',
  doors: '/vehicle/v3/open-door-base.webp',
  roof: '/vehicle/v3/roof-base.webp',
  camping: '/vehicle/v3/camping-base-rhd.webp',
  'interior-door': '/vehicle/v3/vion-door-base.webp',
};

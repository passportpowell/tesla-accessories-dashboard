import * as THREE from 'three';
import type { VehicleStudio } from './vehicle3d';
import type { Profile } from './model';
import { exteriorPaintForProfile } from './challenge';

export function prepareModelY(
  studio: VehicleStudio,
  exterior: Profile['exterior'] = 'Graphite',
) {
  const paint = exteriorPaintForProfile(exterior);
  const materials = new Map<string, THREE.MeshPhysicalMaterial>();
  const presets: Record<string, THREE.MeshPhysicalMaterialParameters> = {
    body: {
      color: paint.hex,
      roughness: paint.roughness,
      metalness: paint.metalness,
      clearcoat: 1,
      clearcoatRoughness: 0.16,
    },
    wheels: { color: '#555b61', metalness: 0.8, roughness: 0.3 },
    tires: { color: '#17191b', metalness: 0, roughness: 0.95 },
    glass_body: {
      color: '#26343c',
      roughness: 0.12,
      metalness: 0.2,
      transparent: true,
      opacity: 0.64,
      depthWrite: false,
    },
    glass_lights: {
      color: '#dddddd',
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    },
    glass_front_lights: {
      color: '#d6e3ed',
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    },
    chrome: { color: '#bdc5cc', roughness: 0.21, metalness: 0.95 },
    chrome_dark: { color: '#42484c', roughness: 0.3, metalness: 0.8 },
    chrome_rear_lights: {
      color: '#9b0e15',
      roughness: 0.25,
      metalness: 0.35,
      clearcoat: 1,
    },
    chrome_rear_2: { color: '#b6babc', roughness: 0.22, metalness: 0.8 },
    calipers: { color: '#b20a10', roughness: 0.42, metalness: 0.5 },
    calipers2: { color: '#44494d', roughness: 0.42, metalness: 0.5 },
    brakedsk: { color: '#82868b', roughness: 0.54, metalness: 0.9 },
    alum: { color: '#555d63', roughness: 0.34, metalness: 0.8 },
    metal: { color: '#33383c', roughness: 0.38, metalness: 0.7 },
    interior: { color: '#22282d', roughness: 0.85, metalness: 0 },
    black: { color: '#171d21', roughness: 0.62, metalness: 0.05 },
    black2: { color: '#141a1e', roughness: 0.42, metalness: 0.08 },
    fenders: { color: '#171b1e', roughness: 0.82, metalness: 0 },
  };
  studio.model?.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const original = Array.isArray(object.material)
      ? object.material[0]
      : object.material;
    let material = materials.get(original.name);
    if (!material) {
      material = new THREE.MeshPhysicalMaterial(
        presets[original.name] || { color: '#353a3f', roughness: 0.55 },
      );
      material.name = original.name;
      if (['body', 'glass_body', 'interior'].includes(original.name)) {
        material.side = THREE.DoubleSide;
      }
      if (original.name === 'body') {
        studio.bindBodyMaterial(material);
      }
      materials.set(original.name, material);
    }
    object.material = material;
    object.castShadow = !material.transparent;
  });
}

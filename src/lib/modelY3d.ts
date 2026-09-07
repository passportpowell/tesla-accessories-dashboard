import * as THREE from 'three';
import type { VehicleStudio } from './vehicle3d';

export function prepareModelY(studio: VehicleStudio) {
  const materials = new Map<string, THREE.MeshPhysicalMaterial>();
  const presets: Record<string, THREE.MeshPhysicalMaterialParameters> = {
    body: { color: '#f5f5f2', roughness: .25, metalness: .25, clearcoat: 1, clearcoatRoughness: .16 },
    wheels: { color: '#555b61', metalness: .8, roughness: .3 },
    tires: { color: '#17191b', metalness: 0, roughness: .95 },
    glass_body: { color: '#26343c', roughness: .12, metalness: .2, transparent: true, opacity: .64, depthWrite: false },
    glass_lights: { color: '#dddddd', roughness: .08, metalness: .1, transparent: true, opacity: .16, depthWrite: false },
    glass_front_lights: { color: '#d6e3ed', roughness: .15, metalness: .1, transparent: true, opacity: .22, depthWrite: false },
    chrome: { color: '#bdc5cc', roughness: .21, metalness: .95 },
    chrome_dark: { color: '#42484c', roughness: .3, metalness: .8 },
    chrome_rear_lights: { color: '#9b0e15', roughness: .25, metalness: .35, clearcoat: 1 },
    chrome_rear_2: { color: '#b6babc', roughness: .22, metalness: .8 },
    calipers: { color: '#b20a10', roughness: .42, metalness: .5 },
    calipers2: { color: '#44494d', roughness: .42, metalness: .5 },
    brakedsk: { color: '#82868b', roughness: .54, metalness: .9 },
    alum: { color: '#555d63', roughness: .34, metalness: .8 },
    metal: { color: '#33383c', roughness: .38, metalness: .7 },
    interior: { color: '#22282d', roughness: .85, metalness: 0 },
    black: { color: '#171d21', roughness: .62, metalness: .05 },
    black2: { color: '#141a1e', roughness: .42, metalness: .08 },
    fenders: { color: '#171b1e', roughness: .82, metalness: 0 },
  };
  studio.model?.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    const original = Array.isArray(object.material) ? object.material[0] : object.material;
    let material = materials.get(original.name);
    if (!material) {
      material = new THREE.MeshPhysicalMaterial(presets[original.name] || { color: '#353a3f', roughness: .55 });
      material.name = original.name;
      if(['body','glass_body','interior'].includes(original.name))material.side=THREE.DoubleSide;
      materials.set(original.name, material);
    }
    object.material = material;
    object.castShadow = !material.transparent;
  });
}

import * as T from 'three';

export const defaultInteriorColour = '#24282c';
export const interiorColourKey = 'vesper-interior-colour-v1';
export const validInteriorColour = (value: string): boolean => /^#[0-9a-f]{6}$/i.test(value);

/** Only upholstery is recoloured. Shared source materials must be isolated
 * from dashboard plastics, belts, exterior paint and accessory finishes. */
export class InteriorColour {
  private surfaces: { material: T.MeshStandardMaterial; map: T.Texture | null; colour: T.Color }[] = [];
  value = defaultInteriorColour;

  bind(cabin: T.Object3D) {
    cabin.traverse(object => {
      if (!(object instanceof T.Mesh) || !/^(Seat_Leather|texture_Leather_|door_(lf|lr|rf|rr)_(movsteer_100|Putih))|^stock-armrest$/.test(object.name)) return;
      const original = Array.isArray(object.material) ? object.material : [object.material];
      const materials = original.map(source => {
        if (!(source instanceof T.MeshStandardMaterial)) return source;
        const material = source.clone();
        this.surfaces.push({ material, map: material.map, colour: material.color.clone() });
        return material;
      });
      object.material = Array.isArray(object.material) ? materials : materials[0];
    });
    this.set(this.value);
  }

  set(value: string) {
    if (!validInteriorColour(value)) return;
    this.value = value.toLowerCase();
    for (const surface of this.surfaces) {
      const original = this.value === defaultInteriorColour;
      surface.material.color.copy(original ? surface.colour : new T.Color(this.value));
      // The donor's dark diffuse texture would tint every chosen colour black.
      surface.material.map = original ? surface.map : null;
      surface.material.needsUpdate = true;
    }
  }
}

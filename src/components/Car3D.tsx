import { useEffect, useRef, useState } from 'react';
import {
  VehicleStudio,
  type StudioModel,
} from './VehicleStudio';
import type { VehicleStudio as Studio } from '../lib/vehicle3d';
import { prepareModelY } from '../lib/modelY3d';
import { applyAccessories } from '../lib/accessoryGeometry';
import {
  prepareCompartments,
  setCompartmentView,
} from '../lib/vehicleCompartments';
import { byId, clearSelections, type Product } from '../lib/model';
import { productsForView } from '../lib/vehiclePlacement';
import { useGarage } from '../lib/store';
import '../vehicle-studio.css';

const model: StudioModel = {
  url: '/vehicle/3d/model-y-2021.glb',
  rotation: [0, 0, 0],
  credit: 'Model by 763468712 · CC BY 4.0',
  source:
    'https://sketchfab.com/3d-models/tesla-model-y-2021-c0a86cac582d4b33aba0fb1b1912d970',
};

export function Car3D({
  view = 'Exterior side',
  selectedProducts = [],
  focusProduct,
  setArea,
}: {
  view?: string;
  selectedProducts?: Product[];
  focusProduct?: (p: Product) => void;
  setArea?: (area: string) => void;
}) {
  const { state, update } = useGarage();
  const studio = useRef<Studio | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [cabinError, setCabinError] = useState(false);
  const visible = productsForView(selectedProducts, view);

  useEffect(() => {
    if (!studio.current) return;
    studio.current.onPick = (object) => {
      const n = object.name.toLowerCase();
      if (/wheel|tire|brake|caliper/.test(n)) {
        setArea?.('Wheels');
        return;
      }
      if (/bonnet|frunk/.test(n)) {
        setArea?.('Frunk');
        return;
      }
      if (/tailgate|boot-|sub-trunk/.test(n)) {
        setArea?.('Boot');
        return;
      }
      if (/door_/.test(n) || /door-/.test(n)) {
        setArea?.('Interior door');
        return;
      }
      if (/lcds|steer|screen/.test(n)) {
        setArea?.('Dashboard');
        return;
      }
      for (let part: typeof object | null = object; part; part = part.parent) {
        const id = part.userData.productId;
        if (id && byId[id]) {
          if (byId[id].carArea === 'Wheels') setArea?.('Wheels');
          else focusProduct?.(byId[id]);
          return;
        }
      }
    };
  }, [loaded, setArea, focusProduct]);

  useEffect(() => {
    if (!loaded || !studio.current) return;
    setCompartmentView(studio.current, 'Exterior side');
    applyAccessories(studio.current, selectedProducts, state);
    setCompartmentView(studio.current, view);
  }, [loaded, selectedProducts, state, view]);

  return (
    <div className="vehicle-explorer vehicle-v5" data-scene="3d">
      <div className="scene-toolbar">
        <span>
          360° Interactive Studio <small> / {view}</small>
        </span>
        <span className="badge">Drag to explore</span>
      </div>
      <VehicleStudio
        model={model}
        view={view}
        exterior={state.profile.exterior}
        onExteriorChange={(exterior) =>
          update((s) => ({ ...s, profile: { ...s.profile, exterior } }))
        }
        hasViewSelections={visible.length > 0}
        hasVehicleSelections={selectedProducts.length > 0}
        onClearView={() =>
          update((s) =>
            clearSelections(
              s,
              visible.map((p) => p.id),
            ),
          )
        }
        onClearVehicle={() =>
          update((s) =>
            clearSelections(
              s,
              selectedProducts.map((p) => p.id),
            ),
          )
        }
        onReady={(s) => {
          studio.current = s;
          prepareModelY(s, state.profile.exterior);
          prepareCompartments(s);
          void s
            .loadCabin()
            .then(() => setLoaded(true))
            .catch(() => {
              setCabinError(true);
              setLoaded(true);
            });
        }}
      />
      <small className="studio-asset-note">
        RHD cabin study adapted from{' '}
        <a
          href="https://sketchfab.com/3d-models/tesla-2018-model-3-5ef9b845aaf44203b6d04e2c677e444f"
          target="_blank"
          rel="noopener noreferrer"
        >
          Ameer Studio’s Model 3 · CC BY 4.0
        </a>
        . Vehicle and accessory fitment are illustrative.
      </small>
      {cabinError && (
        <p role="alert">
          The cabin asset could not load. Reload to retry; your selections are
          saved.
        </p>
      )}
    </div>
  );
}

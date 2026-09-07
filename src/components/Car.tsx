import { fittingIssue } from './ProductFittings';
import { Car3D } from './Car3D';
import { useEffect, useState, type CSSProperties } from 'react';

import {
  byId,
  products,
  clearSelections,
  wheelAssignments,
  type Product,
} from '../lib/model';

import { useGarage } from '../lib/store';

import { sceneForView, sceneImages } from '../lib/vehiclePreview';

import { productsForView } from '../lib/vehiclePlacement';

import { ProductPhoto, productImages, productImageAudit } from './ProductPhoto';

import {
  FittedAccessories,
  hasFittedPreview,
  hasAnimatedPreview,
} from './FittedAccessories';

import { productLocation } from '../lib/productLocation';

import {
  ZoomIn,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Camera,
  Trash2,
} from 'lucide-react';

type Props = {
  area: string;

  setArea: (area: string) => void;

  view?: string;

  lit?: string[];

  selectedProducts?: Product[];

  openProduct?: (id: string) => void;

  focusedProduct?: string | null;

  focusRequest?: number;

  focusProduct?: (p: Product) => void;
};

export const areas = [
  'Exterior',

  'Dashboard',

  'Cabin',

  'Interior door',

  'Doors',

  'Front',

  'Rear',

  'Boot',

  'Frunk',

  'Roof',

  'Roof rack',

  'Wheels',

  'Camping',
];

type Point = [string, number, number];

const exterior: Point[] = [
  ['Front', 17, 67],

  ['Frunk', 30, 47],

  ['Dashboard', 42, 39],

  ['Cabin', 57, 39],

  ['Roof rack', 58, 23],

  ['Doors', 62, 57],

  ['Wheels', 40, 71],

  ['Boot', 82, 43],

  ['Rear', 90, 39],
];

const interior: Point[] = [
  ['Dashboard', 50, 40],

  ['Cabin', 29, 73],

  ['Interior door', 89, 58],

  ['Roof', 50, 12],
];

export function Car(props: Props) { return <Car3D {...props} />; }

export function PhotoCar({
  area,

  setArea,

  view = 'Exterior side',

  selectedProducts = [],

  openProduct,

  focusedProduct = null,

  focusRequest = 0,

  focusProduct,
}: Props) {
  const { state, update } = useGarage();

  const scene = sceneForView(view);

  const visible = productsForView(selectedProducts, view);

  const focused = focusedProduct ? byId[focusedProduct] : undefined;

  const [mode, setMode] = useState<'vehicle' | 'photo' | 'compare'>('vehicle');

  const [zoom, setZoom] = useState(1);

  const [animationsPaused, setAnimationsPaused] = useState(false);

  const [pan, setPan] = useState({ x: 0, y: 0 });

  const [drag, setDrag] = useState<{
    x: number;

    y: number;

    px: number;

    py: number;
  } | null>(null);

  const [wheelView, setWheelView] = useState<'front' | 'rear' | 'both'>(
    'front',
  );

  const [compareIds, setCompareIds] = useState<[string, string]>(['', '']);

  const candidates = productsForView(products, view).filter(
    (p) => productImages[p.id]?.match === 'exact-product',
  );

  const actualId =
    focused && productsForView([focused], view).length
      ? focused.id
      : visible.find((p) => productImages[p.id])?.id;

  const actual = actualId ? productImages[actualId] : undefined;

  const wheel = wheelAssignments(state);

  const mixed =
    view === 'Wheels' &&
    wheel.mix &&
    wheel.front &&
    wheel.rear &&
    wheel.front !== wheel.rear;

  useEffect(() => {
    setZoom(1);

    setPan({ x: 0, y: 0 });

    setMode('vehicle');
  }, [view]);

  // Selection keeps the vehicle canvas; photos are opened explicitly.
  useEffect(() => {
    setMode('vehicle');
  }, [focusedProduct, focusRequest]);

  const camera: [number, number, number] =
    mode !== 'vehicle'
      ? [50, 50, 1]
      : view === 'Wheels'
        ? wheelView === 'front'
          ? [40, 71, 1.9]
          : wheelView === 'rear'
            ? [84.7, 65, 2.3]
            : [50, 50, 1]
        : view === 'Dashboard/centre screen' &&
            focused?.id !== 'infotainment-carplay-data--9'
          ? [52, 48, 1.35]
          : view === 'Roof rack'
            ? [59, 26, 1.55]
            : [50, 50, 1];

  const transform: CSSProperties = {
    transform: `translate(${pan.x}px,${pan.y}px) scale(${Number((camera[2] * zoom).toFixed(4))})`,

    transformOrigin: `${camera[0]}% ${camera[1]}%`,
  };

  const points: Point[] =
    scene === 'exterior'
      ? exterior
      : scene === 'interior'
        ? interior
        : scene === 'front'
          ? [
              ['Front', 50, 72],

              ['Frunk', 50, 45],
            ]
          : scene === 'rear'
            ? [
                ['Rear', 50, 35],

                ['Boot', 50, 54],
              ]
            : scene === 'trunk'
              ? [
                  ['Boot', 50, 70],

                  ['Camping', 50, 32],
                ]
              : scene === 'frunk'
                ? [['Frunk', 50, 60]]
                : scene === 'doors'
                  ? [
                      ['Doors', 81, 70],

                      ['Interior door', 61, 51],
                    ]
                  : scene === 'roof'
                    ? [['Roof', 50, 45]]
                    : scene === 'rear-cabin'
                      ? [
                          ['Rear seats', 50, 52],
                          ['Cabin', 50, 93],
                          ['Roof', 50, 12],
                        ]
                      : scene === 'storage'
                        ? [
                            ['Open storage', 35, 49],
                            ['Cabin', 72, 72],
                          ]
                        : scene === 'camping'
                          ? [
                              ['Camping', 50, 65],

                              ['Boot', 82, 70],
                            ]
                          : [['Interior door', 36, 39]];

  const inside = [
    'interior',
    'interior-door',
    'rear-cabin',
    'roof',
    'storage',
  ].includes(scene);

  const rotate = (direction: number) => {
    if (inside) {
      const angles = [
        'Cabin',
        'Interior door',
        'Rear seats',
        'Roof',
        'Open storage',
      ];
      const current =
        scene === 'interior'
          ? 'Cabin'
          : scene === 'interior-door'
            ? 'Interior door'
            : scene === 'rear-cabin'
              ? 'Rear seats'
              : scene === 'roof'
                ? 'Roof'
                : 'Open storage';
      setArea(
        angles[
          (angles.indexOf(current) + direction + angles.length) % angles.length
        ],
      );
      return;
    }

    const angles = ['Front', 'Exterior', 'Rear'];

    const i = scene === 'front' ? 0 : scene === 'rear' ? 2 : 1;

    setArea(angles[(i + direction + 3) % 3]);
  };

  const clear = (entire: boolean) => {
    const ids = entire
      ? selectedProducts.map((p) => p.id)
      : visible.map((p) => p.id);

    update((s) => clearSelections(s, ids));

    setMode('vehicle');

    setZoom(1);

    setPan({ x: 0, y: 0 });
  };

  const showCompare = () => {
    const same = candidates.filter((p) => p.category === focused?.category);

    const options = same.length >= 2 ? same : candidates;

    setCompareIds([options[0]?.id || '', options[1]?.id || '']);

    setMode('compare');

    setZoom(1);

    setPan({ x: 0, y: 0 });
  };

  const photoPanel = (id: string, label?: string) => {
    const p = byId[id],
      photo = productImages[id];

    return (
      <div
        className="actual-photo-panel"

        data-photo-product-id={id}

        key={id + label}
      >
        {label && <strong>{label}</strong>}

        {p && photo ? (
          <>
            <ProductPhoto
              product={p}

              variant="compare"

              installation
              scene={scene}

              onOpen={() => openProduct?.(id)}
            />

            <span className="actual-photo-name">{p.name}</span>
          </>
        ) : (
          <div className="exact-photo-unavailable">
            <Camera size={30} />

            <strong>Exact product photo unavailable</strong>

            <p>
              A specific matching product and variant must be verified before
              showing its design.
            </p>

            {p && (
              <button onClick={() => openProduct?.(id)}>
                View product details
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="vehicle-explorer vehicle-v3 vehicle-v4">
      <div className="scene-toolbar">
        <span>
          <Camera size={15} />

          {view}
        </span>

        <div role="group" aria-label="Vehicle appearance">
          <button
            aria-pressed={mode === 'vehicle'}

            onClick={() => {
              setMode('vehicle');

              setZoom(1);

              setPan({ x: 0, y: 0 });
            }}
          >
            Vehicle map
          </button>

          <button
            aria-pressed={mode === 'photo'}

            disabled={!actualId}

            onClick={() => {
              setMode('photo');

              setZoom(1);

              setPan({ x: 0, y: 0 });
            }}
          >
            Actual product photo
          </button>

          <button
            aria-pressed={mode === 'compare'}

            disabled={candidates.length < 2}

            onClick={showCompare}
          >
            Compare designs
          </button>
        </div>
      </div>

      {actual?.variants && (
        <label className="preview-variant-control">
          Product finish{' '}
          <select
            aria-label="Product finish"
            value={
              state.decisions[actualId!]?.previewVariant ||
              actual.defaultVariant
            }
            onChange={(e) => {
              const value = e.target.value;
              update((s) => ({
                ...s,
                decisions: {
                  ...s.decisions,
                  [actualId!]: {
                    ...(s.decisions[actualId!] || {
                      status: 'Considering',
                      notes: '',
                    }),
                    previewVariant: value,
                  },
                },
              }));
            }}
          >
            {Object.entries(actual.variants).map(([key, v]) => (
              <option key={key} value={key}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
      )}
      {mode === 'compare' && (
        <div className="design-comparison-selectors">
          {compareIds.map((id, i) => (
            <select
              aria-label={`Compare design ${i + 1}`}

              key={i}

              value={id}

              onChange={(e) =>
                setCompareIds((ids) =>
                  i === 0 ? [e.target.value, ids[1]] : [ids[0], e.target.value],
                )
              }
            >
              {candidates

                .filter((p) => p.id !== compareIds[1 - i])

                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          ))}
        </div>
      )}

      <div
        className={`vehicle-stage ${mode === 'vehicle' ? '' : 'actual-product-stage'} ${drag ? 'is-dragging' : ''}`}

        data-testid="vehicle-stage"

        data-scene={scene}

        data-mode={mode}

        onPointerDown={(e) => {
          if (
            mode === 'vehicle' &&
            (camera[2] * zoom > 1 || inside) &&
            e.target instanceof HTMLImageElement
          ) {
            e.currentTarget.setPointerCapture(e.pointerId);

            setDrag({ x: e.clientX, y: e.clientY, px: pan.x, py: pan.y });
          }
        }}

        onPointerMove={(e) => {
          if (drag)
            setPan({
              x: Math.max(-300, Math.min(300, drag.px + e.clientX - drag.x)),

              y: Math.max(-200, Math.min(200, drag.py + e.clientY - drag.y)),
            });
        }}

        onPointerUp={() => setDrag(null)}

        onPointerCancel={() => setDrag(null)}
      >
        {mode === 'vehicle' ? (
          <div className="vehicle-scene" style={transform}>
            <img
              className="vehicle-render"

              src={sceneImages[scene]}

              alt={`Pre-Juniper Model Y ${view} — empty vehicle`}

              draggable={false}
            />

            <FittedAccessories
              items={visible}
              scene={scene}
              paused={animationsPaused}
            />

            {focused &&
              visible.some((p) => p.id === focused.id) &&
              !hasFittedPreview(focused, scene) &&
              (() => {
                const l = productLocation(focused, scene);
                return (
                  <div
                    className="fitting-location-outline"
                    data-location-product={focused.id}
                    aria-label={l.label}
                    style={{
                      left: `${l.x - l.w / 2}%`,
                      top: `${l.y - l.h / 2}%`,
                      width: `${l.w}%`,
                      height: `${l.h}%`,
                    }}
                  />
                );
              })()}

            {view !== 'Wheels' &&
              points.map(([name, x, y]) => (
                <button
                  key={name}

                  className={`photo-hotspot ${name === area ? 'selected' : ''}`}

                  style={{
                    left: `${x}%`,

                    top: `${y}%`,

                    scale: 1 / (camera[2] * zoom),
                  }}

                  aria-label={`Explore ${name}`}

                  aria-pressed={name === area}

                  onClick={() => setArea(name)}
                >
                  <span className="hotspot-dot" />

                  <span className="hotspot-label">{name}</span>
                </button>
              ))}
          </div>
        ) : mode === 'compare' ? (
          <div className="actual-photo-grid">
            {compareIds.map((id) => photoPanel(id))}
          </div>
        ) : mixed ? (
          <div className="actual-photo-grid">
            {photoPanel(wheel.front!, 'Front axle')}

            {photoPanel(wheel.rear!, 'Rear axle')}
          </div>
        ) : (
          photoPanel(actualId || '')
        )}

        {mode !== 'vehicle' && (
          <button
            className="vehicle-map-inset"

            onClick={() => setMode('vehicle')}

            aria-label="Return to vehicle map"
          >
            <img src={sceneImages[scene]} alt={`${view} vehicle map`} />

            <span>Vehicle map</span>
          </button>
        )}
      </div>

      <div className="scene-caption">
        <span>
          {mode === 'vehicle'
            ? 'Vehicle preview · fitted product photos; placement is illustrative'
            : mode === 'compare'
              ? 'Actual product designs · comparison does not change selections'
              : actual
                ? 'Actual supplier photography'
                : 'No substitute image shown'}
        </span>

        <span>{visible.length} selected in this view</span>
      </div>

      {mode === 'vehicle' && (
        <>
          <div className="camera-navigation" aria-label="Camera navigation">
            <button
              onClick={() => {
                setZoom(1 / camera[2]);

                setPan({ x: 0, y: 0 });
              }}
            >
              Zoom out to full view
            </button>

            {(inside || ['exterior', 'front', 'rear'].includes(scene)) && (
              <div className="rotate-camera">
                <button
                  aria-label="Rotate camera left"

                  onClick={() => rotate(-1)}
                >
                  <ChevronLeft size={16} />
                  Rotate left
                </button>

                <span>
                  {inside
                    ? 'Front seats · Doors · Rear seats · Roof · Storage'
                    : 'Front · Side · Rear'}
                </span>

                <button
                  aria-label="Rotate camera right"

                  onClick={() => rotate(1)}
                >
                  Rotate right
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>

          {inside && (
            <div className="interior-camera-controls">
              <span>Pan interior</span>
              {(
                [
                  ['Left', 45, 0],
                  ['Right', -45, 0],
                  ['Up', 0, 35],
                  ['Down', 0, -35],
                ] as const
              ).map(([name, x, y]) => (
                <button
                  key={name}
                  aria-label={`Pan interior ${name.toLowerCase()}`}
                  onClick={() => {
                    setZoom((z) => Math.max(z, 1.2));
                    setPan((p) => ({
                      x: Math.max(-300, Math.min(300, p.x + x)),
                      y: Math.max(-200, Math.min(200, p.y + y)),
                    }));
                  }}
                >
                  {name}
                </button>
              ))}
              <button onClick={() => setArea('Rear seats')}>
                Look at rear seats
              </button>
              <button onClick={() => setArea('Open storage')}>
                Open glovebox & console
              </button>
            </div>
          )}

          <div className="scene-controls">
            {view === 'Wheels' && (
              <div className="axle-view" aria-label="Wheel camera">
                {(['front', 'rear', 'both'] as const).map((a) => (
                  <button
                    key={a}

                    aria-pressed={wheelView === a}

                    onClick={() => {
                      setWheelView(a);

                      setZoom(1);

                      setPan({ x: 0, y: 0 });
                    }}
                  >
                    {a === 'both'
                      ? 'Both axles'
                      : `${a === 'front' ? 'Front' : 'Rear'} wheel`}
                  </button>
                ))}
              </div>
            )}

            <label>
              <ZoomIn size={16} />

              <span>Zoom</span>

              <input
                aria-label="Vehicle zoom"

                type="range"

                min={1 / camera[2]}

                max="2"

                step="any"

                value={zoom}

                onChange={(e) => setZoom(Number(e.target.value))}
              />
            </label>

            <button
              onClick={() => {
                setZoom(1);

                setPan({ x: 0, y: 0 });
              }}
            >
              <RotateCcw size={14} />
              Reset view
            </button>
          </div>
        </>
      )}

      {mode === 'vehicle' && visible.some(hasAnimatedPreview) && (
        <div className="operating-preview-controls">
          <span>
            Repeating demonstration ·{' '}
            {animationsPaused ? 'paused' : 'playing continuously'}
            <small>
              Motion and light effects illustrate operation. Swivel mounts are
              adjusted by hand.
            </small>
          </span>
          <button
            aria-label="Pause or resume accessory animations"
            aria-pressed={animationsPaused}
            onClick={() => setAnimationsPaused((p) => !p)}
          >
            {animationsPaused ? 'Resume animations' : 'Pause animations'}
          </button>
        </div>
      )}

      {focused &&
        mode === 'vehicle' &&
        visible.some((p) => p.id === focused.id) && (
          <div className="fitting-location-summary">
            <strong>{productLocation(focused, scene).label}</strong>
            {!productImages[focused.id] && (
              <span>
                Exact design unresolved: {productImageAudit[focused.id]?.note}
              </span>
            )}
          </div>
        )}

      {visible.some((p) => !hasFittedPreview(p, scene)) && (
        <div className="fitting-location-summary" role="status">
          <strong>Selected, but not rendered</strong>
          {visible
            .filter((p) => !hasFittedPreview(p, scene))
            .map((p) => (
              <p key={p.id} data-unrendered-product={p.id}>
                {p.name}: {fittingIssue(p.id)}
              </p>
            ))}
        </div>
      )}
      <div className="selection-dock" data-testid="selected-vehicle-products">
        <div className="selection-dock-heading">
          <strong>
            {focused && productsForView([focused], view).length
              ? focused.name
              : 'Selected in this view'}
          </strong>

          <span aria-live="polite">
            {focused && productsForView([focused], view).length
              ? selectedProducts.some((p) => p.id === focused.id)
                ? 'Selected'
                : 'Not selected'
              : `${visible.length} items`}
          </span>
        </div>

        <div className="selection-strip">
          {visible.map((p) => (
            <div
              className={`selection-chip ${focusedProduct === p.id ? 'focused' : ''}`}

              key={p.id}

              data-product-id={p.id}
            >
              <ProductPhoto
                product={p}

                variant="thumb"

                onOpen={() => openProduct?.(p.id)}
              />

              <button onClick={() => focusProduct?.(p)}>
                {p.name}

                <small>
                  {hasFittedPreview(p, scene)
                    ? 'Shown on vehicle'
                    : 'Preview unavailable'}
                </small>
              </button>

              <button
                className="remove-chip"

                aria-label={`Remove ${p.name} from build`}

                onClick={() => {
                  update((s) => clearSelections(s, [p.id]));

                  setMode('vehicle');
                }}
              >
                ×
              </button>
            </div>
          ))}

          {!visible.length && (
            <p>
              Nothing selected. Add an accessory from the options beside the
              car.
            </p>
          )}
        </div>

        <div className="clear-selection-controls">
          <button disabled={!visible.length} onClick={() => clear(false)}>
            <Trash2 size={14} />
            Remove all in this view
          </button>

          <button
            disabled={!selectedProducts.length}

            onClick={() => clear(true)}
          >
            <Trash2 size={14} />
            Remove all from vehicle
          </button>
        </div>
      </div>
    </div>
  );
}

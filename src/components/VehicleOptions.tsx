import { geometryProducts } from '../lib/geometryProductIds';
import { AccessoryFinishes } from './AccessoryFinishes';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useGarage } from '../lib/store';
import {
  products,
  categories,
  usable,
  chosen,
  statusOf,
  setStatus,
  isWheelStyle,
  chooseWheel,
  wheelAssignments,
  setWheelMix,
  removeWheel,
  type Product,
} from '../lib/model';
import { productsForView, categoryLabel } from '../lib/vehiclePlacement';
import { recommendedIds } from '../lib/recommendations';
import { ProductPhoto, productPhotoForFinish, productImageAudit } from './ProductPhoto';

export function VehicleOptions({
  area,
  view,
  scope,
  setScope,
  focusProduct,
  openProduct,
  focusedId,
  tag = '',
}: {
  area: string;
  view: string;
  scope: 'recommended' | 'area';
  setScope: (s: 'recommended' | 'area') => void;
  focusProduct: (p: Product) => void;
  openProduct: (id: string) => void;
  focusedId: string | null;
  tag?: string;
}) {
  const { state, update } = useGarage();
  const [search, setSearch] = useState('');
  const [axle, setAxle] = useState<'both' | 'front' | 'rear'>('both');
  const eligible =
    scope === 'recommended'
      ? productsForView(products, view).filter((p) => recommendedIds.has(p.id))
      : productsForView(products, view);
  const all = eligible.filter(
    (p) =>
      usable(p, state) &&
      (!tag || p.tags.includes(tag)) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  );
  // Canonical grouping/rank never depends on selection or focus.
  const groups = categories
    .map((category) => ({
      category,
      items: all
        .filter((p) => p.category === category)
        .sort((a, b) => a.rank - b.rank),
    }))
    .filter((g) => g.items.length);
  const wheel = wheelAssignments(state);
  const applied = (p: Product) =>
    isWheelStyle(p) && wheel.mix
      ? axle === 'both'
        ? wheel.front === p.id && wheel.rear === p.id
        : wheel[axle] === p.id
      : chosen(p, state);
  const browse = (scope: 'area' | 'recommended') => {
    setScope(scope);
    setSearch('');
    requestAnimationFrame(() => {
      document
        .querySelector('.map-workspace')
        ?.scrollIntoView({ block: 'start', behavior: 'instant' });
      const list = document.querySelector('.options-list');
      if (list) list.scrollTop = 0;
    });
  };
  const toggle = (p: Product) => {
    update((s) => {
      if (isWheelStyle(p) && wheel.mix && axle !== 'both')
        return wheelAssignments(s)[axle] === p.id
          ? removeWheel(s, p.id, axle)
          : chooseWheel(s, p.id, axle);
      if (!applied(p))
        return isWheelStyle(p)
          ? chooseWheel(s, p.id, axle)
          : setStatus(s, p.id, 'Preferred');
      const next = setStatus(s, p.id, 'Considering');
      delete next.decisions[p.id].phase;
      return next;
    });
    focusProduct(p);
  };
  return (
    <aside
      className="focus-panel vehicle-options"
      aria-label="Vehicle accessories"
    >
      <div className="options-heading">
        <p className="eyebrow">BUILD BESIDE YOUR CAR</p>
        <h2>{area}</h2>
        <div className="options-tabs">
          <button
            aria-pressed={scope === 'recommended'}
            onClick={() => {
              browse('recommended');
            }}
          >
            Recommended
          </button>
          <button
            aria-pressed={scope === 'area'}
            onClick={() => {
              browse('area');
            }}
          >
            All {area.toLowerCase()} options
          </button>
        </div>
        <input
          aria-label="Search vehicle options"
          placeholder="Find an accessory…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <small>{all.length} options · grouped by accessory type</small>
        {view === 'Wheels' && (
          <div className="wheel-options">
            <label>
              <input
                type="checkbox"
                checked={wheel.mix}
                onChange={(e) => {
                  update((s) => setWheelMix(s, e.target.checked));
                  setAxle('both');
                }}
              />
              Mix front and rear designs
            </label>
            {wheel.mix ? (
              <label>
                Apply wheel design to{' '}
                <select
                  aria-label="Apply wheel design to"
                  value={axle}
                  onChange={(e) => setAxle(e.target.value as typeof axle)}
                >
                  <option value="both">Both axles</option>
                  <option value="front">Front axle</option>
                  <option value="rear">Rear axle</option>
                </select>
              </label>
            ) : (
              <small>One wheel or cover design for all four wheels.</small>
            )}
          </div>
        )}
      </div>
      <div className="options-list">
        {!all.length && (
          <p className="options-empty">
            {scope === 'recommended' && !search
              ? 'No recommendations for this view. Browse all options below.'
              : 'No accessories match. Try a different search or view.'}
          </p>
        )}
        {groups.map((g) => (
          <details className="option-group" key={g.category}>
            <summary>
              <span>{categoryLabel(g.category)}</span>
              <span className="option-group-count">{g.items.length}</span>
              <ChevronDown size={15} aria-hidden="true" />
            </summary>
            {g.items.map((p) => {
              const photo = productPhotoForFinish(p.id, state);
              return (
              <article
                className={`vehicle-option ${focusedId === p.id ? 'focused' : ''}`}
                key={p.id}
                data-product-id={p.id}
              >
                <ProductPhoto
                  product={p}
                  variant="thumb"
                  onOpen={() => openProduct(p.id)}
                />
                <div className="option-copy">
                  <button
                    className="product-name"
                    onClick={() => focusProduct(p)}
                  >
                    {p.name}
                  </button>
                  <div className="option-badges">
                    <span title={productImageAudit[p.id]?.note}>
                      {photo
                        ? 'Verified product photo'
                        : 'Exact photo unavailable'}
                    </span>
                    <span
                      title={
                        geometryProducts.has(p.id)
                          ? 'A three-dimensional design estimate, attached to the car. Not manufacturer CAD.'
                          : 'A matching 3D asset has not yet been built.'
                      }
                    >
                      {geometryProducts.has(p.id)
                        ? '3D design preview'
                        : 'No fitted preview'}
                    </span>
                    {recommendedIds.has(p.id) && <span>Recommended</span>}
                    <span>{statusOf(p, state)}</span>
                    {isWheelStyle(p) && chosen(p, state) && (
                      <span>
                        {wheel.front === p.id && wheel.rear === p.id
                          ? 'Both axles'
                          : wheel.front === p.id
                            ? 'Front axle'
                            : 'Rear axle'}
                      </span>
                    )}
                  </div>
                  {photo?.productIdentity && (
                    <small
                      className="shown-product-identity"
                      title={photo.note}
                    >
                      Shown: {photo.productIdentity}
                    </small>
                  )}
                  {p.id === 'main-screen-swivel--1' && (
                    <small className="shown-product-identity">
                      Supplied alternative: version 1.0. V2 identity remains
                      unresolved.
                    </small>
                  )}
                  <p>{p.priceDisplay.split('\n')[0]}</p>
                  <AccessoryFinishes product={p} />
                  <div className="option-actions">
                    <button
                      className="map-select"
                      aria-label={`${applied(p) ? 'Remove' : 'Select'} ${p.name}`}
                      aria-pressed={applied(p)}
                      onClick={() => toggle(p)}
                    >
                      {isWheelStyle(p) && wheel.mix && axle !== 'both'
                        ? applied(p)
                          ? `${axle === 'front' ? 'Front' : 'Rear'} selected ✓`
                          : `Apply to ${axle}`
                        : chosen(p, state)
                          ? 'Selected ✓'
                          : 'Select'}
                    </button>
                    <button
                      aria-label={`View location for ${p.name}`}
                      onClick={() => focusProduct(p)}
                    >
                      View location
                    </button>
                    <button onClick={() => openProduct(p.id)}>Details</button>
                  </div>
                </div>
              </article>
              );
            })}
          </details>
        ))}
      </div>
      {scope === 'recommended' && (
        <button
          className="view-all-in-map"
          onClick={() => {
            browse('area');
          }}
        >
          View all {area.toLowerCase()} options
        </button>
      )}
    </aside>
  );
}

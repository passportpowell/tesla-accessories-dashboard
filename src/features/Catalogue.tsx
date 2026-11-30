import { useState, useDeferredValue } from 'react';
import { ProductPhoto, productImages } from '../components/ProductPhoto';
import { AccessoryFinishes } from '../components/AccessoryFinishes';
import {
  Search,
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
  Star,
  Plus,
  Check,
  GitCompareArrows,
  X,
} from 'lucide-react';
import {
  products,
  byId,
  categories,
  statuses,
  statusOf,
  assessment,
  fitmentGaps,
  ranked,
  moveRank,
  selectWinner,
  setStatus,
  placeInPhase,
  phases,
  researchFlags,
  dependencies,
  modeScore,
  clash,
  type Product,
  type Status,
  csv,
  download,
  safeUrl,
} from '../lib/model';
import { useGarage } from '../lib/store';
import { Modal, Field, ProductLink, CopyButton, Empty } from '../components/UI';
type Actions = {
  compare: string[];
  toggleCompare: (id: string) => void;
  openProduct: (id: string) => void;
};
export function ProductCard({
  p,
  compare,
  toggleCompare,
  openProduct,
}: { p: Product } & Actions) {
  const { state, update } = useGarage();
  const fit = assessment(p, state.profile);
  const rank = ranked(p.category, state).findIndex((q) => q.id === p.id) + 1;
  const blocked = fit.state === 'Incompatible/excluded';
  const gaps = blocked ? [] : fitmentGaps(p, state.profile);
  const winner = state.winners[p.category] === p.id;
  return (
    <article
      className={`product-card ${winner ? 'winner' : ''}`}
      data-testid="product-card"
    >
      <div className="card-top">
        <span className="rank">
          {String(rank).padStart(2, '0')} <span>/ {p.brand}</span>
        </span>
        <button
          className={`icon-button ${compare.includes(p.id) ? 'active' : ''}`}
          aria-label={`Compare ${p.name}`}
          aria-pressed={compare.includes(p.id)}
          onClick={() => toggleCompare(p.id)}
        >
          <GitCompareArrows size={17} />
        </button>
      </div>
      <ProductPhoto product={p} onOpen={() => openProduct(p.id)} />
      <p className="eyebrow">
        {p.carArea} · {p.category.toLowerCase()}
      </p>
      <button className="product-name" onClick={() => openProduct(p.id)}>
        {p.name}
      </button>
      <p className="price">{p.priceDisplay}</p>
      <div className="badges">
        <span
          className={`badge ${p.priceConfidence === 'Previously verified' ? 'good' : ''}`}
        >
          {p.priceConfidence}
        </span>
        {p.lastChecked && (
          <span className="small">Last checked: {p.lastChecked}</span>
        )}
      </div>
      <p className={`fit-note ${blocked ? 'danger' : ''}`}>{fit.state}</p>
      {gaps.length > 0 && (
        <p className="fit-gaps">To confirm: {gaps.join(' · ')}</p>
      )}
      <p className="rank-reason">{p.rankReason}</p>
      <details className="card-evidence">
        <summary>Function, dependencies & notes</summary>
        <p>{p.description}</p>
        <p>
          <strong>Dependencies:</strong>{' '}
          {p.dependencies.map((id) => byId[id]?.name || id).join(', ') ||
            'Not supplied'}
        </p>
        <p>
          <strong>Overlaps:</strong>{' '}
          {p.overlapsWith.map((id) => byId[id]?.name).join(', ') ||
            'None identified by application'}
        </p>
        <p>
          <strong>Research flags:</strong>{' '}
          {researchFlags(p, state).join(' · ') || 'None identified'}
        </p>
        <p>
          <strong>Your notes:</strong>{' '}
          {state.decisions[p.id]?.notes ||
            'No private notes yet. Add them in Details.'}
        </p>
      </details>
      {p.discountCode && (
        <div className="discount">
          <span>{p.discountNote}</span>
          <CopyButton text={p.discountCode} label={p.discountCode} />
        </div>
      )}
      <div className="card-footer">
        <button
          className={winner ? 'active' : ''}
          disabled={blocked}
          onClick={() => update((s) => selectWinner(s, p.id))}
        >
          <Star size={15} fill={winner ? 'currentColor' : 'none'} />
          {winner ? 'Your winner' : 'Choose winner'}
        </button>
        <button
          aria-label={`Details for ${p.name}`}
          onClick={() => openProduct(p.id)}
        >
          Details
        </button>
      </div>
      <label className="status-control">
        Status
        <select
          aria-label={`Status for ${p.name}`}
          value={statusOf(p, state)}
          onChange={(e) =>
            update((s) => setStatus(s, p.id, e.target.value as Status))
          }
        >
          {statuses.map((s) => (
            <option
              key={s}
              disabled={
                blocked &&
                ['Preferred', 'Plan to buy', 'Bought', 'Installed'].includes(s)
              }
            >
              {s}
            </option>
          ))}
        </select>
      </label>
      <ProductLink p={p} />
    </article>
  );
}
export function Catalogue({
  compare,
  toggleCompare,
  openProduct,
  initialArea = '',
}: Actions & { initialArea?: string }) {
  const { state } = useGarage();
  const [q, setQ] = useState('');
  const deferredQ = useDeferredValue(q);
  const [sort, setSort] = useState('lens');
  const [advanced, setAdvanced] = useState(false);
  const [f, setF] = useState<Record<string, string>>({ area: initialArea });
  const filter = (key: string, value: string) => setF({ ...f, [key]: value });
  const toggleChip = (key: string, val: string) =>
    setF((cur) => ({ ...cur, [key]: cur[key] === val ? '' : val }));
  const searchLower = deferredQ.trim().toLowerCase();
  const list = products
    .filter((p) => {
      const fit = assessment(p, state.profile);
      const s = statusOf(p, state);
      const kind = /COSMETIC|SPOILER|MIRROR CAPS/.test(p.category)
        ? 'Cosmetic'
        : p.tags.includes('Technology')
          ? 'Technical'
          : 'Physical';
      const hasPhoto = Boolean(productImages[p.id]?.src);
      return (
        (!searchLower ||
          `${p.name} ${p.brand} ${p.category} ${p.description} ${p.sourceNote} ${state.decisions[p.id]?.notes || ''}`
            .toLowerCase()
            .includes(searchLower)) &&
        (!f.area || p.carArea === f.area) &&
        (!f.category || p.category === f.category) &&
        (!f.brand || p.brand === f.brand) &&
        (!f.status || s === f.status) &&
        (!f.currency || p.currency === f.currency) &&
        (!f.fit || fit.state === f.fit) &&
        (!f.price ||
          (f.price === 'Known'
            ? p.numericPrice !== null
            : p.numericPrice === null)) &&
        (!f.rank ||
          ranked(p.category, state)[Number(f.rank) - 1]?.id === p.id) &&
        (!f.discount || Boolean(p.discountCode || p.discountPrice)) &&
        (!f.photo || hasPhoto) &&
        (!f.dependency || p.dependencies.length > 0) &&
        (!f.kind || kind === f.kind) &&
        (!f.install ||
          (f.install === 'Unassessed'
            ? p.installationDifficulty === 'Unassessed'
            : p.tags.includes('Technology') || p.tags.includes('Styling'))) &&
        (!f.reversible || p.reversible === f.reversible) &&
        (!f.exact || fit.state === 'Needs exact fitment check') &&
        (!f.ecosystem || p.brand === f.ecosystem) &&
        (!f.tag || p.tags.includes(f.tag)) &&
        (!f.lens || modeScore(p, state.mode) >= 15)
      );
    })
    .sort((a, b) => {
      if (sort === 'rank') return a.rank - b.rank;
      if (sort === 'price-asc') {
        const pa = a.numericPrice ?? Number.POSITIVE_INFINITY;
        const pb = b.numericPrice ?? Number.POSITIVE_INFINITY;
        return pa - pb || a.rank - b.rank;
      }
      if (sort === 'photo') {
        const ha = Number(Boolean(productImages[b.id]?.src)) - Number(Boolean(productImages[a.id]?.src));
        return ha || modeScore(b, state.mode) - modeScore(a, state.mode);
      }
      return modeScore(b, state.mode) - modeScore(a, state.mode);
    });
  const activeFilters = Object.entries(f).filter(([, v]) => Boolean(v));
  return (
    <>
      <div className="toolbar">
        <label className="search">
          <Search size={19} aria-hidden="true" />
          <input
            placeholder="Search every detail, brand or function…"
            aria-label="Search catalogue"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button
              type="button"
              className="icon-button"
              aria-label="Clear catalogue search"
              onClick={() => setQ('')}
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </label>
        <button onClick={() => setAdvanced(!advanced)} aria-expanded={advanced}>
          <SlidersHorizontal size={17} /> Filters{' '}
          {activeFilters.length || ''}
        </button>
        <button
          onClick={() =>
            download(
              'vesper-catalogue.csv',
              csv(list, state),
              'text/csv;charset=utf-8',
            )
          }
        >
          Export visible CSV
        </button>
      </div>
      <div className="filter-row">
        <select
          aria-label="Filter area"
          value={f.area || ''}
          onChange={(e) => filter('area', e.target.value)}
        >
          <option value="">Every area</option>
          {[...new Set(products.map((p) => p.carArea))].map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <select
          aria-label="Filter category"
          value={f.category || ''}
          onChange={(e) => filter('category', e.target.value)}
        >
          <option value="">Every decision group</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Filter status"
          value={f.status || ''}
          onChange={(e) => filter('status', e.target.value)}
        >
          <option value="">Every status</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Sort catalogue"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="lens">Sort: {state.mode} lens</option>
          <option value="rank">Sort: Default rank</option>
          <option value="price-asc">Sort: Price low to high</option>
          <option value="photo">Sort: Verified photo first</option>
        </select>
        <span className="muted">
          {list.length} options · {state.mode} lens
        </span>
      </div>
      <div className="quick-chips" aria-label="Quick catalogue filters">
        <button
          type="button"
          className={f.photo ? 'active' : ''}
          aria-pressed={Boolean(f.photo)}
          onClick={() => toggleChip('photo', 'Verified')}
        >
          Verified photo
        </button>
        <button
          type="button"
          className={
            f.fit === 'Confirmed from supplied information' ? 'active' : ''
          }
          aria-pressed={f.fit === 'Confirmed from supplied information'}
          onClick={() =>
            toggleChip('fit', 'Confirmed from supplied information')
          }
        >
          Confirmed fitment
        </button>
        <button
          type="button"
          className={f.discount ? 'active' : ''}
          aria-pressed={Boolean(f.discount)}
          onClick={() => toggleChip('discount', 'Available')}
        >
          Has discount
        </button>
        <button
          type="button"
          className={f.currency === 'GBP' ? 'active' : ''}
          aria-pressed={f.currency === 'GBP'}
          onClick={() => toggleChip('currency', 'GBP')}
        >
          UK GBP priced
        </button>
        {(activeFilters.length > 0 || q) && (
          <button
            type="button"
            onClick={() => {
              setF({});
              setQ('');
            }}
          >
            Reset ({activeFilters.length + (q ? 1 : 0)})
          </button>
        )}
      </div>
      {advanced && (
        <div className="filter-panel">
          {Object.entries({
            brand: [...new Set(products.map((p) => p.brand))],
            rank: ['1', '2', '3', '4', '5'],
            fit: [
              'Confirmed from supplied information',
              'Needs exact fitment check',
              'Incompatible/excluded',
            ],
            price: ['Known', 'Unknown'],
            currency: ['GBP', 'EUR', 'USD', 'Unknown'],
            discount: ['Available'],
            kind: ['Physical', 'Technical', 'Cosmetic'],
            install: ['Likely installation (inferred)', 'Unassessed'],
            dependency: ['Requires another product'],
            reversible: ['Unassessed'],
            exact: ['Needs exact-car confirmation'],
            ecosystem: ['S3XY', 'JOWUA', 'Tesla OEM'],
            tag: [
              'Exterior',
              'Interior',
              'Protection',
              'Technology',
              'Comfort',
              'Charging',
              'Storage',
              'Cleaning',
              'Camping',
              'Styling',
              'Emergency',
            ],
            lens: ['Relevant to current build mode'],
          }).map(([key, options]) => (
            <Field key={key} label={key}>
              <select
                value={f[key] || ''}
                onChange={(e) => filter(key, e.target.value)}
              >
                <option value="">All</option>
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
          ))}
          <button
            onClick={() => {
              setF({});
              setQ('');
            }}
          >
            Clear filters
          </button>
          <p className="muted">
            Physical/technical/cosmetic and likely installation are application
            inferences. Reversibility is unassessed in the supplied data.
          </p>
        </div>
      )}
      <div className="product-grid">
        {list.map((p) => (
          <ProductCard
            key={p.id}
            p={p}
            compare={compare}
            toggleCompare={toggleCompare}
            openProduct={openProduct}
          />
        ))}
      </div>
      {!list.length && (
        <Empty>
          No matching options. Clear a filter or try a broader search.
        </Empty>
      )}
    </>
  );
}
export function Decisions({ compare, toggleCompare, openProduct }: Actions) {
  const { state, update } = useGarage();
  const [category, setCategory] = useState(categories[0]);
  const [decisionFilter, setDecisionFilter] = useState<'all' | 'undecided' | 'winner'>('all');
  const decidedCount = categories.filter((c) => Boolean(state.winners[c])).length;
  const visibleCategories = categories.filter((c) =>
    decisionFilter === 'all'
      ? true
      : decisionFilter === 'undecided'
        ? !state.winners[c]
        : Boolean(state.winners[c]),
  );
  const nextUndecided = categories.find((c) => !state.winners[c] && c !== category)
    || categories.find((c) => !state.winners[c]);
  const list = ranked(category, state);
  return (
    <>
      <div className="decisions-progress">
        <span className="decisions-progress-meta">
          <strong>{decidedCount}</strong> / {categories.length} decision groups have a winner
        </span>
        <div className="decisions-progress-bar" aria-hidden="true">
          <span style={{ width: `${Math.round((decidedCount / Math.max(1, categories.length)) * 100)}%` }} />
        </div>
        <div className="quick-chips" style={{ margin: 0 }}>
          {(['all', 'undecided', 'winner'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={decisionFilter === mode ? 'active' : ''}
              onClick={() => {
                setDecisionFilter(mode);
                const nextList = categories.filter((c) =>
                  mode === 'all' ? true : mode === 'undecided' ? !state.winners[c] : Boolean(state.winners[c]),
                );
                if (nextList.length && !nextList.includes(category)) {
                  setCategory(nextList[0]);
                }
              }}
            >
              {mode === 'all' ? 'All groups' : mode === 'undecided' ? 'Undecided' : 'Winner chosen'}
            </button>
          ))}
        </div>
        {nextUndecided && (
          <button type="button" onClick={() => setCategory(nextUndecided)}>
            Next undecided
          </button>
        )}
      </div>
      <div className="decision-controls">
        <Field label="Decision group">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {(visibleCategories.length ? visibleCategories : categories).map((c) => (
              <option key={c} value={c}>
                {state.winners[c] ? `★ ${c}` : c}
              </option>
            ))}
          </select>
        </Field>
        <button
          onClick={() =>
            update((s) => {
              const rankings = { ...s.rankings };
              delete rankings[category];
              return { ...s, rankings };
            })
          }
        >
          Restore original ranking
        </button>
      </div>
      <div className="callout">
        <Star size={22} />
        <div>
          <h3>Why this is #1</h3>
          <p>
            {list[0]?.name}: {list[0]?.rankReason}
          </p>
          <span className="muted">
            {state.rankings[category]
              ? 'Your manual order overrides the supplied ranking.'
              : 'Supplied ranking considers fitment, usefulness, integration, support, installation, style and value. Evidence gaps remain visible.'}{' '}
            Mode: {state.mode}; changing a lens never changes your winner.
          </span>
        </div>
      </div>
      <div className="decision-list">
        {list.map((p, i) => (
          <div key={p.id} className="decision-item">
            <div className="ranking-controls">
              <span className="big-rank">{String(i + 1).padStart(2, '0')}</span>
              <button
                aria-label={`Move ${p.name} up`}
                disabled={i === 0}
                onClick={() => update((s) => moveRank(s, p.id, -1))}
              >
                <ArrowUp size={18} />
              </button>
              <button
                aria-label={`Move ${p.name} down`}
                disabled={i === list.length - 1}
                onClick={() => update((s) => moveRank(s, p.id, 1))}
              >
                <ArrowDown size={18} />
              </button>
            </div>
            <ProductCard
              p={p}
              compare={compare}
              toggleCompare={toggleCompare}
              openProduct={openProduct}
            />
          </div>
        ))}
      </div>
    </>
  );
}
export function ProductDetail({
  id,
  onClose,
  toggleCompare,
  compare,
}: {
  id: string;
  onClose: () => void;
  toggleCompare: (id: string) => void;
  compare: string[];
}) {
  const { state, update } = useGarage();
  const p = byId[id];
  const [urlDraft, setUrlDraft] = useState(state.research[id]?.url || '');
  const fit = assessment(p, state.profile);
  const missing = dependencies(p, state);
  const research = state.research[id] || {
    price: '',
    date: '',
    url: '',
    fitment: '',
    screenshot: '',
    confidence: 'Unverified' as const,
  };
  return (
    <Modal title={p.name} onClose={onClose} wide>
      <div className="detail-grid">
        <section>
          <ProductPhoto product={p} variant="detail" />
          <AccessoryFinishes product={p} />
          <p className="eyebrow">
            {p.brand} / {p.carArea}
          </p>
          <p>{p.description}</p>
          <div className="price-block">
            <p className="price">{p.priceDisplay}</p>
            <span className="badge">{p.priceConfidence}</span>
            {p.lastChecked && (
              <p className="muted">
                Last checked: {p.lastChecked}. Supplied historical evidence; not
                a live price.
              </p>
            )}
          </div>
          <p className="muted">
            Numeric totals use the first quoted value of a range and the
            supplied discount when available; tax, delivery and today’s
            availability remain unknown.
          </p>
          <ProductLink p={p} />
          {p.discountCode && (
            <CopyButton
              text={p.discountCode}
              label={`Copy ${p.discountCode}`}
            />
          )}
          <div className="callout">
            <div>
              <h3>{fit.state}</h3>
              <p>{fit.note}</p>
              {fitmentGaps(p, state.profile).length > 0 && (
                <p className="fit-gaps">
                  Still unknown in your vehicle profile:{' '}
                  {fitmentGaps(p, state.profile).join(' · ')}
                </p>
              )}
            </div>
          </div>
          <h3>Why this ranking</h3>
          <p>{p.rankReason}</p>
          <dl className="specs">
            {Object.entries({
              Dependency:
                p.dependencies.map((x) => byId[x]?.name || x).join(', ') ||
                'Not supplied',
              'Missing dependency':
                missing.map((x) => byId[x]?.name || x).join(', ') ||
                'None identified by application',
              'Overlapping options':
                p.overlapsWith.map((x) => byId[x]?.name).join(', ') ||
                'None identified',
              'Can replace':
                p.replaces.map((x) => byId[x]?.name).join(', ') ||
                'Not supplied',
              'Works well with':
                p.complements.map((x) => byId[x]?.name).join(', ') ||
                'Not supplied',
              'Installation location': `${p.carArea} (application inference)`,
              'Installation time / risk': 'Unassessed',
              'Tools / panels / electrical connections':
                'Unassessed; follow the exact supplier installation guide',
              Reversibility: p.reversible,
              'Warranty risk': p.warrantyRisk,
              'Visual clutter': clash(p, state) || p.visualClutter,
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <details>
            <summary>Original supplied record — preserved</summary>
            <pre className="source-record">
              {p.name}
              {'\n'}
              {p.sourceNote}
            </pre>
            <div className="link-list">
              {p.urls.map((url) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {url}
                </a>
              ))}
            </div>
          </details>
        </section>
        <section className="detail-actions">
          <h3>Your decision</h3>
          <Field label="Status">
            <select
              value={statusOf(p, state)}
              onChange={(e) =>
                update((s) => setStatus(s, id, e.target.value as Status))
              }
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <button
            className="primary"
            disabled={fit.state === 'Incompatible/excluded'}
            onClick={() => update((s) => selectWinner(s, id))}
          >
            <Star size={16} /> Choose winner
          </button>
          <Field label="Add to build phase">
            <select
              value={state.decisions[id]?.phase || ''}
              onChange={(e) =>
                e.target.value &&
                update((s) =>
                  placeInPhase(
                    s,
                    id,
                    e.target.value as (typeof phases)[number],
                  ),
                )
              }
            >
              <option value="">Choose a phase…</option>
              {phases.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Field>
          <button onClick={() => toggleCompare(id)}>
            {compare.includes(id) ? <Check size={16} /> : <Plus size={16} />}{' '}
            {compare.includes(id) ? 'In comparison' : 'Add to comparison'}
          </button>
          <Field label="Private notes">
            <textarea
              rows={4}
              value={state.decisions[id]?.notes || ''}
              onChange={(e) =>
                update((s) => ({
                  ...s,
                  decisions: {
                    ...s.decisions,
                    [id]: {
                      ...s.decisions[id],
                      status: statusOf(p, s),
                      notes: e.target.value,
                    },
                  },
                }))
              }
            />
          </Field>
          <h3>Research needed</h3>
          <ul className="research-flags">
            {researchFlags(p, state).map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
          <h3>Separate research record</h3>
          <p className="muted">
            Your findings supplement the source. They never overwrite it or
            automatically confirm fitment.
          </p>
          {(['price', 'date', 'url', 'fitment', 'screenshot'] as const).map(
            (key) => (
              <Field
                key={key}
                label={
                  {
                    price: 'Verified price (original currency)',
                    date: 'Date checked',
                    url: 'Direct source URL',
                    fitment: 'Exact fitment note',
                    screenshot: 'Screenshot / evidence note',
                  }[key]
                }
              >
                <input
                  type={
                    key === 'date' ? 'date' : key === 'url' ? 'url' : 'text'
                  }
                  value={key === 'url' ? urlDraft : research[key]}
                  onChange={(e) => {
                    if (key === 'url') setUrlDraft(e.target.value);
                    if (
                      key === 'url' &&
                      e.target.value &&
                      !safeUrl(e.target.value)
                    )
                      return;
                    update((s) => ({
                      ...s,
                      research: {
                        ...s.research,
                        [id]: { ...research, [key]: e.target.value },
                      },
                    }));
                  }}
                />
              </Field>
            ),
          )}
          <Field label="Research confidence / provenance">
            <select
              value={research.confidence}
              onChange={(e) =>
                update((s) => ({
                  ...s,
                  research: {
                    ...s.research,
                    [id]: {
                      ...research,
                      confidence: e.target.value as typeof research.confidence,
                    },
                  },
                }))
              }
            >
              <option>Unverified</option>
              <option>User checked</option>
              <option>Agent-researched price</option>
            </select>
          </Field>
        </section>
      </div>
    </Modal>
  );
}
export function Compare({
  ids,
  onClose,
  remove,
  openProduct,
}: {
  ids: string[];
  onClose: () => void;
  remove: (id: string) => void;
  openProduct: (id: string) => void;
}) {
  const { state, update } = useGarage();
  const items = ids.map((id) => byId[id]);
  const fields: [string, (p: Product) => string][] = [
    ['Original price', (p) => p.priceDisplay],
    ['Currency', (p) => p.currency],
    ['Discount', (p) => p.discountNote],
    ['Price confidence', (p) => p.priceConfidence],
    [
      'Exact fitment',
      (p) =>
        assessment(p, state.profile).state +
        ' · ' +
        assessment(p, state.profile).note,
    ],
    [
      'Still to confirm',
      (p) =>
        fitmentGaps(p, state.profile).join(' · ') ||
        'Nothing outstanding in your vehicle profile',
    ],
    ['Function', (p) => p.description],
    ['Location', (p) => p.carArea + ' (inferred)'],
    [
      'Dependency',
      (p) =>
        p.dependencies.map((id) => byId[id]?.name || id).join(', ') ||
        'Not supplied',
    ],
    [
      'Overlaps',
      (p) =>
        p.overlapsWith.map((id) => byId[id]?.name).join(', ') || 'Not supplied',
    ],
    [
      'Strongest advantage',
      (p) => p.rankReason + ' (supplied ranking rationale)',
    ],
    ['Main drawback', (p) => researchFlags(p, state)[0] || 'Unassessed'],
    ['Visual clutter', (p) => clash(p, state) || 'Unassessed'],
    ['Reversibility', (p) => p.reversible],
    ['User status', (p) => statusOf(p, state)],
    ['Recommendation', (p) => p.rankReason],
  ];
  return (
    <Modal
      title={`Compare your options · ${ids.length}/4`}
      onClose={onClose}
      wide
    >
      <div className="toolbar">
        <p className="small comparison-scroll-hint">Scroll across to see all products.</p>
        <button
          onClick={() =>
            download(
              'vesper-comparison.csv',
              csv(items, state),
              'text/csv;charset=utf-8',
            )
          }
        >
          Export comparison CSV
        </button>
      </div>
      {!items.length ? (
        <Empty>Add up to four products from the catalogue.</Empty>
      ) : (
        // Keep the scroll container keyboard-focusable in browsers that require an explicit tab stop.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        <div className="table-scroll" role="region" aria-label="Product comparison" tabIndex={0}>
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col">Decision detail</th>
                {items.map((p) => (
                  <th key={p.id} scope="col">
                    <ProductPhoto
                      product={p}
                      variant="compare"
                      onOpen={() => openProduct(p.id)}
                    />
                    <button
                      className="product-name"
                      onClick={() => openProduct(p.id)}
                    >
                      {p.name}
                    </button>
                    <button
                      aria-label={`Remove ${p.name} from comparison`}
                      onClick={() => remove(p.id)}
                    >
                      Remove
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fields.map(([label, fn]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {items.map((p) => (
                    <td key={p.id}>{fn(p)}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row">Your choice</th>
                {items.map((p) => (
                  <td key={p.id}>
                    <button
                      className="primary"
                      disabled={
                        assessment(p, state.profile).state ===
                        'Incompatible/excluded'
                      }
                      onClick={() => update((s) => selectWinner(s, p.id))}
                    >
                      Choose winner
                    </button>
                    <ProductLink p={p} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}

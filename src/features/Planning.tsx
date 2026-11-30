import { InstallPrint } from '../components/InstallPrint';
import { useState } from 'react';
import { finishGroups } from '../lib/accessoryFinishes';
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  GripVertical,
  AlertTriangle,
  Printer,
  Download,
  ArrowRight,
  Check,
  Link2,
} from 'lucide-react';
import { useGarage } from '../lib/store';
import {
  products,
  byId,
  selected,
  chosen,
  usable,
  phases,
  placeInPhase,
  totals,
  money,
  conflicts,
  dependencies,
  statusOf,
  assessment,
  clash,
  download,
  csv,
  type Product,
  type State,
} from '../lib/model';
import { Field, Empty, SectionTitle } from '../components/UI';
export function Budget({ items }: { items?: Product[] }) {
  const { state, update } = useGarage();
  const t = totals(items || selected(state), state.rates);
  return (
    <div className="budget-panel">
      <div className="budget-main">
        <p className="eyebrow">BUILD INVESTMENT / SUPPLIED PRICES</p>
        <h2>
          {money(t.knownGBP)} <span>known GBP</span>
        </h2>
        <p>+ {money(t.estimated)} estimated conversion</p>
        <div className="budget-bar">
          <span
            style={{
              width: `${Math.min(100, (t.gbpTotal / (state.budget || 1)) * 100)}%`,
            }}
          />
        </div>
        <p className="muted">
          {money(t.gbpTotal)} against {money(state.budget)} target · {t.unknown}{' '}
          unknown prices
          {t.unconverted > 0
            ? ` · ${t.unconverted} foreign prices await a rate`
            : ''}
        </p>
      </div>
      <div>
        <Field label="Budget target (£)">
          <input
            type="number"
            min="0"
            max="10000000"
            value={state.budget}
            onChange={(e) =>
              update((s) => ({
                ...s,
                budget: Math.min(10000000, Math.max(0, Number(e.target.value))),
              }))
            }
          />
        </Field>
        <p className="muted">
          Original currencies:{' '}
          {Object.entries(t.sums)
            .map(([c, n]) => money(n, c))
            .join(' · ')}
        </p>
        <p className="muted">
          Supplied discount savings:{' '}
          {Object.entries(t.savings)
            .map(([c, n]) => money(n, c))
            .join(' · ')}
        </p>
        <p className="small">
          {t.included} included features carry no additional line cost. Their
          parent kit remains required. Range totals use the first supplied
          figure; delivery, tax and promotions remain unverified.
        </p>
      </div>
    </div>
  );
}
function PlanCard({
  p,
  openProduct,
}: {
  p: Product;
  openProduct: (id: string) => void;
}) {
  const { state, update } = useGarage();
  const finishes = finishGroups(p.id, state)
    .flatMap(({ selected }) => selected && selected.id !== 'included' ? [selected.label] : []);
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: p.id });
  return (
    <article
      className="plan-card"
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px,${transform.y}px,0)`
          : undefined,
        zIndex: isDragging ? 30 : undefined,
        opacity: isDragging ? 0.7 : 1,
      }}
    >
      <div className="plan-card-title">
        <button
          className="drag-handle"
          aria-label={`Drag ${p.name}`}
          {...listeners}
          {...attributes}
        >
          <GripVertical size={17} />
        </button>
        <button className="product-name" onClick={() => openProduct(p.id)}>
          {p.name}
        </button>
      </div>
      <p className="small">{p.priceDisplay.split('\n')[0]}</p>
      {finishes.length > 0 && <p className="small">{finishes.join(' · ')}</p>}
      {dependencies(p, state).length > 0 && (
        <p className="danger small">Dependency still needed</p>
      )}
      <select
        aria-label={`Phase for ${p.name}`}
        value={state.decisions[p.id]?.phase || 'Day 1 essentials'}
        onChange={(e) =>
          update((s) =>
            placeInPhase(s, p.id, e.target.value as (typeof phases)[number]),
          )
        }
      >
        {phases.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </select>
    </article>
  );
}
function Lane({
  phase,
  items,
  openProduct,
}: {
  phase: string;
  items: Product[];
  openProduct: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: phase });
  return (
    <section
      ref={setNodeRef}
      className={`plan-lane ${isOver ? 'drag-over' : ''}`}
    >
      <h3>
        {phase}
        <span>{items.length}</span>
      </h3>
      {items.map((p) => (
        <PlanCard key={p.id} p={p} openProduct={openProduct} />
      ))}
      {!items.length && <p className="drop-hint">Drop an accessory here</p>}
    </section>
  );
}
export function ConflictWarnings() {
  const { state, update } = useGarage();
  const warnings = conflicts(state);
  const blocked = products.filter(
    (p) =>
      chosen(p, state) &&
      !usable(p, state) &&
      !['Rejected', 'Excluded'].includes(statusOf(p, state)),
  );
  return (
    <>
      {blocked.length > 0 && (
        <div className="callout warning">
          <AlertTriangle />
          <div>
            <h3>
              Profile changed: {blocked.length} selected items are incompatible
            </h3>
            <p>
              {blocked.map((p) => p.name).join(', ')}. Kept in your records;
              excluded from active build totals and installation plans.
            </p>
          </div>
        </div>
      )}
      {warnings.length > 0 && (
        <div className="callout warning">
          <AlertTriangle />
          <div>
            <h3>
              {warnings.length} duplicate-function warnings
              {state.allowDuplicates ? ' · intentionally allowed' : ''}
            </h3>
            {warnings.map((w) => (
              <p key={w.label}>
                <strong>{w.label.toLowerCase()}:</strong>{' '}
                {w.items.map((p) => p.name).join(' + ')}
              </p>
            ))}
            <label className="check">
              <input
                type="checkbox"
                checked={state.allowDuplicates}
                onChange={(e) =>
                  update((s) => ({ ...s, allowDuplicates: e.target.checked }))
                }
              />{' '}
              Allow intentional redundancy; keep warnings visible
            </label>
          </div>
        </div>
      )}
    </>
  );
}
export function Planner({
  openProduct,
}: {
  openProduct: (id: string) => void;
}) {
  const { state, update, notice } = useGarage();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  );
  const all = products.filter(
    (p) =>
      chosen(p, state) ||
      ['Rejected', 'Installed'].includes(statusOf(p, state)),
  );
  function dragEnd(e: DragEndEvent) {
    if (
      e.over &&
      phases.includes(String(e.over.id) as (typeof phases)[number])
    ) {
      update((s) =>
        placeInPhase(
          s,
          String(e.active.id),
          String(e.over!.id) as (typeof phases)[number],
        ),
      );
      notice('Accessory moved');
    }
  }
  let cumulative = 0;
  return (
    <>
      <Budget />
      <ConflictWarnings />
      <div className="toolbar">
        <p className="muted">
          Drag by the grip, or use each phase selector with a keyboard.
        </p>
        <button
          onClick={() =>
            download(
              'vesper-shopping-list.csv',
              csv(selected(state), state),
              'text/csv;charset=utf-8',
            )
          }
        >
          <Download size={16} /> Shopping CSV
        </button>
        <button onClick={() => window.print()}>
          <Printer size={16} /> Print build
        </button>
      </div>
      {!all.length && (
        <Empty>
          Choose a winner or add an accessory from its details to begin your
          build.
        </Empty>
      )}
      <DndContext sensors={sensors} onDragEnd={dragEnd}>
        <div className="planning-board">
          {phases.map((phase) => (
            <Lane
              key={phase}
              phase={phase}
              items={all.filter(
                (p) =>
                  (state.decisions[p.id]?.phase ||
                    (statusOf(p, state) === 'Installed'
                      ? 'Installed'
                      : statusOf(p, state) === 'Rejected'
                        ? 'Rejected'
                        : 'Day 1 essentials')) === phase,
              )}
              openProduct={openProduct}
            />
          ))}
        </div>
      </DndContext>
      <SectionTitle title="Your build, over time" kicker="CUMULATIVE COST" />
      <div className="timeline">
        {phases
          .filter((p) => !['Rejected', 'Installed'].includes(p))
          .map((phase) => {
            const items = selected(state).filter(
              (p) =>
                (state.decisions[p.id]?.phase || 'Day 1 essentials') === phase,
            );
            const t = totals(items, state.rates);
            cumulative += t.gbpTotal;
            return (
              <div key={phase}>
                <span className="status-dot" />
                <h3>{phase}</h3>
                <strong>{money(cumulative)}</strong>
                <p className="small">
                  {items.length} accessories · {t.unknown} unknown-price
                  additions
                </p>
              </div>
            );
          })}
      </div>
    </>
  );
}
export function Install({
  openProduct,
}: {
  openProduct: (id: string) => void;
}) {
  const { state, update } = useGarage();
  const [checklist, setChecklist] = useState(true);
  const all = selected(state).filter(
    (p) => statusOf(p, state) !== 'Installed' && !p.purchaseFamily,
  );
  const areas = [...new Set(all.map((p) => p.installGroup))];
  function order(items: Product[]) {
    const visited = new Set<string>();
    const output: Product[] = [];
    function visit(p: Product) {
      if (visited.has(p.id)) return;
      visited.add(p.id);
      p.dependencies
        .map((id) => byId[id])
        .filter((q) => q && items.some((x) => x.id === q.id))
        .forEach(visit);
      output.push(p);
    }
    items.forEach(visit);
    return output;
  }
  return (
    <>
      <div className="toolbar">
        <p className="muted">
          Group work by area. Confirm supplier instructions before removing any
          panels.
        </p>
        <button onClick={() => setChecklist(!checklist)}>
          <Check size={17} />
          {checklist ? 'Checklist on' : 'Checklist off'}
        </button>
        <button onClick={() => window.print()}>
          <Printer size={17} /> Print install plan
        </button>
      </div>
      <ConflictWarnings />
      <div className="callout">
        <Link2 />
        <div>
          <h3>One area, one considered session.</h3>
          <p>
            The order below puts selected dependencies first within each area.
            Across areas, fit required control hardware before its dependent
            accessory. Panel removal, electrical connections, tools, time and
            risk are unassessed; the app does not invent installation
            instructions.
          </p>
        </div>
      </div>
      {!areas.length && (
        <Empty>
          Add chosen accessories to your build to create an install weekend.
        </Empty>
      )}
      {areas.map((area, index) => {
        const items = order(all.filter((p) => p.installGroup === area));
        return (
          <section className="install-group" key={area}>
            <div className="section-title">
              <div>
                <p className="eyebrow">
                  SESSION {String(index + 1).padStart(2, '0')}
                </p>
                <h2>{area}</h2>
              </div>
              <span className="badge">{items.length} accessories</span>
            </div>
            <dl className="install-specs">
              <div>
                <dt>Shared panels</dt>
                <dd>Unassessed</dd>
              </div>
              <div>
                <dt>Electrical connection area</dt>
                <dd>Unassessed</dd>
              </div>
              <div>
                <dt>Shared tools</dt>
                <dd>Unassessed</dd>
              </div>
              <div>
                <dt>Time / risk</dt>
                <dd>Unassessed</dd>
              </div>
            </dl>
            {items.map((p, i) => (
              <div key={p.id} className="install-row">
                {checklist && (
                  <input
                    type="checkbox"
                    aria-label={`Installation checklist ${p.name}`}
                    checked={Boolean(state.installChecks[p.id])}
                    onChange={(e) =>
                      update((s) => ({
                        ...s,
                        installChecks: {
                          ...s.installChecks,
                          [p.id]: e.target.checked,
                        },
                      }))
                    }
                  />
                )}
                <span className="rank">{i + 1}</span>
                <div>
                  <button
                    className="product-name"
                    onClick={() => openProduct(p.id)}
                  >
                    {p.name}
                  </button>
                  <p className="small">
                    Reversible: {p.reversible} ·{' '}
                    {dependencies(p, state).length
                      ? `Required first: ${dependencies(p, state)
                          .map((id) => byId[id]?.name)
                          .join(', ')}`
                      : 'No unmet dependency identified; confirm supplier guide'}
                  </p>
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </>
  );
}
export function Relationships({
  openProduct,
}: {
  openProduct: (id: string) => void;
}) {
  const { state } = useGarage();
  const [id, setId] = useState(products[0].id);
  const p = byId[id];
  const [relation, setRelation] = useState('Competes');
  const relationCounts = {
    Competes: p.overlapsWith.filter((rid) => Boolean(byId[rid])).length,
    Requires: p.dependencies.filter((rid) => Boolean(byId[rid])).length,
    Replaces: p.replaces.filter((rid) => Boolean(byId[rid])).length,
    Complements: p.complements.filter((rid) => Boolean(byId[rid])).length,
  } as const;
  const ecosystems = [
    { label: 'S3XY ecosystem', match: (x: Product) => /s3xy/i.test(x.name) || /enhance/i.test(x.brand) },
    { label: 'T-Launch 5-in-1', match: (x: Product) => /t-launch/i.test(x.name) },
    { label: 'Carlinkit T2C', match: (x: Product) => /t2c/i.test(x.name) || /carlinkit/i.test(x.brand) },
    { label: 'Blind-spot monitor', match: (x: Product) => /blind-spot/i.test(x.name) },
  ]
    .map((preset) => ({ label: preset.label, item: products.find(preset.match) }))
    .filter((entry): entry is { label: string; item: Product } => Boolean(entry.item));
  const ids =
    relation === 'Competes'
      ? p.overlapsWith
      : relation === 'Requires'
        ? p.dependencies
        : relation === 'Replaces'
          ? p.replaces
          : p.complements;
  const targets = ids.map((rid) => byId[rid]).filter(Boolean);
  return (
    <>
      <ConflictWarnings />
      <div className="decision-controls">
        <Field label="Focus accessory">
          <select value={id} onChange={(e) => setId(e.target.value)}>
            {products.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.name}
              </option>
            ))}
          </select>
        </Field>
        <div className="segmented">
          {['Competes', 'Requires', 'Replaces', 'Complements'].map((r) => (
            <button
              className={relation === r ? 'active' : ''}
              key={r}
              onClick={() => setRelation(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      {ecosystems.length > 0 && (
        <div className="relation-presets" aria-label="Quick ecosystem presets">
          <span className="muted">Quick ecosystems:</span>
          {ecosystems.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={id === preset.item.id ? 'active' : ''}
              onClick={() => setId(preset.item.id)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
      <div className="relation-summary" aria-label="Relationship counts for focused product">
        {(Object.entries(relationCounts) as Array<[string, number]>).map(
          ([label, count]) => (
            <button
              key={label}
              type="button"
              className={`badge ${relation === label ? 'good' : ''}`}
              onClick={() => setRelation(label)}
            >
              {label}: {count}
            </button>
          ),
        )}
      </div>
      <div className="relationship-view">
        <div className="relationship-centre">
          <p className="eyebrow">FOCUS PRODUCT</p>
          <h2>{p.name}</h2>
          <span className="badge">{statusOf(p, state)}</span>
          <p className="muted">
            {relation === 'Replaces'
              ? 'What disappears if I buy this?'
              : relation === 'Requires'
                ? 'What needs to come first?'
                : relation === 'Complements'
                  ? 'What works alongside it?'
                  : 'Which alternatives solve a similar problem?'}
          </p>
          <button onClick={() => openProduct(p.id)}>Open details</button>
        </div>
        <div className="relationship-edges">
          <span className="edge-label">
            {relation.toUpperCase()}
            <ArrowRight size={18} />
          </span>
          {targets.length ? (
            targets.map((q) => (
              <button
                className={`relationship-node ${chosen(q, state) ? 'selected' : ''}`}
                key={q.id}
                onClick={() => openProduct(q.id)}
              >
                <span>
                  <strong>{q.name}</strong>
                  <small>
                    {q.carArea} · {statusOf(q, state)}
                  </small>
                </span>
                <ArrowRight size={16} />
              </button>
            ))
          ) : (
            <Empty>No relationship supplied or inferred for this view.</Empty>
          )}
        </div>
      </div>
      <p className="muted">
        Relationship edges are application inferences from supplied functions.
        Same-area options can be complementary; a graph edge is a review prompt,
        not proof of incompatibility. Selecting a kit does not delete any
        alternative.
      </p>
    </>
  );
}
export function DNA() {
  const { state, update } = useGarage();
  const all = selected(state);
  const labels = [
    'Practicality',
    'Protection',
    'Technology',
    'Comfort',
    'Camping',
    'Performance',
    'Style',
    'OEM appearance',
    'Cabin simplicity',
    'Install complexity',
  ];
  const tags = [
    'Storage',
    'Protection',
    'Technology',
    'Comfort',
    'Camping',
    'Performance',
    'Styling',
  ];
  const visible = all.filter((p) =>
    /display|cluster|screenmate|phone mount|strip/i.test(p.name),
  );
  const scores = labels.map((_, i) =>
    i < 7
      ? Math.min(
          100,
          all.filter(
            (p) =>
              p.tags.includes(tags[i]) ||
              (i === 5 && p.category.includes('PERFORMANCE')),
          ).length * 20,
        )
      : i === 7
        ? Math.max(0, 100 - all.filter((p) => clash(p, state)).length * 15)
        : i === 8
          ? Math.max(0, 100 - visible.length * 16)
          : Math.min(
              100,
              all.filter(
                (p) =>
                  p.tags.includes('Technology') || p.tags.includes('Styling'),
              ).length * 12,
            ),
  );
  const point = (i: number, r: number) => [
    250 + Math.sin((i * Math.PI) / 5) * r,
    250 - Math.cos((i * Math.PI) / 5) * r,
  ];
  const polygon = (radius: number) =>
    labels.map((_, i) => point(i, radius).join(',')).join(' ');
  return (
    <div className="dna-layout">
      <section className="panel">
        <p className="eyebrow">YOUR BUILD DNA</p>
        <h2>A signature, in ten dimensions.</h2>
        <p className="muted">
          Application heuristic · based on {all.length} chosen accessories.
          Count-based scores describe intent, not measured performance or
          installation difficulty.
        </p>
        <svg
          viewBox="0 0 500 500"
          className="radar"
          role="img"
          aria-label="Build DNA radar; values are listed below"
        >
          {[40, 80, 120, 160].map((r) => (
            <polygon
              key={r}
              points={polygon(r)}
              fill="none"
              stroke="var(--line)"
            />
          ))}
          {labels.map((label, i) => {
            const [x, y] = point(i, 160);
            const [tx, ty] = point(i, 205);
            return (
              <g key={label}>
                <path d={`M250 250 L${x} ${y}`} stroke="var(--line)" />
                <text
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  fill="var(--muted)"
                  fontSize="12"
                >
                  {label}
                </text>
              </g>
            );
          })}
          <polygon
            points={scores
              .map((score, i) => point(i, score * 1.6).join(','))
              .join(' ')}
            fill="var(--accent)"
            fillOpacity=".15"
            stroke="var(--accent)"
            strokeWidth="2"
          />
        </svg>
        <div className="dna-values">
          {labels.map((l, i) => (
            <div key={l}>
              <span>{l}</span>
              <strong>{all.length ? scores[i] : '—'}</strong>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <p className="eyebrow">VISUAL COHESION</p>
        <h2>Set your material language.</h2>
        <div className="material-grid">
          {[
            'Black interior',
            'White interior',
            'Carbon fibre',
            'Alcantara',
            'Graphite',
            'Brushed metal',
            'Warm ambient lighting',
            'Cool ambient lighting',
            'OEM+',
            'Highly customised',
          ].map((v) => (
            <button
              className={state.cohesion.includes(v) ? 'active' : ''}
              aria-pressed={state.cohesion.includes(v)}
              key={v}
              onClick={() =>
                update((s) => ({
                  ...s,
                  cohesion: s.cohesion.includes(v)
                    ? s.cohesion.filter((x) => x !== v)
                    : [...s.cohesion, v],
                }))
              }
            >
              {v}
            </button>
          ))}
        </div>
        <div className="clutter-meter">
          <span>{visible.length}</span>
          <div>
            <h3>Visible cabin additions</h3>
            <p className="muted">
              Clean-cabin penalty: {Math.min(100, visible.length * 16)} points.
              Application heuristic: each visible display, mount or strip adds
              16 points.
            </p>
          </div>
        </div>
        {all
          .filter((p) => clash(p, state))
          .map((p) => (
            <div className="mini-product" key={p.id}>
              <div>
                <h3>{p.name}</h3>
                <p>{clash(p, state)}</p>
              </div>
            </div>
          ))}
        {!all.some((p) => clash(p, state)) && (
          <p className="muted">
            No material or cabin conflicts identified by the current heuristic.
          </p>
        )}
      </section>
    </div>
  );
}
export function PrintSummary({ state }: { state: State }) {
  return (
    <section className="print-summary">
      <h1>Vesper Garage — build summary</h1>
      <p>
        UK pre-Juniper Model Y · {state.profile.steering} ·{' '}
        {state.profile.registration}
      </p>
      <p>
        Build {state.profile.buildMonth || 'unknown'} · {state.profile.trim} ·{' '}
        {state.profile.processor} · {state.profile.hardware} ·{' '}
        {state.profile.wheels}-inch wheels
      </p>
      <p>
        Known GBP: {money(totals(selected(state), state.rates).knownGBP)} ·
        converted estimate:{' '}
        {money(totals(selected(state), state.rates).estimated)} · unknown
        prices: {totals(selected(state), state.rates).unknown}
      </p>
      <p>
        Original-currency totals:{' '}
        {Object.entries(totals(selected(state), state.rates).sums)
          .map(([currency, value]) => money(value, currency))
          .join(' · ')}
        {' · '}
        {totals(selected(state), state.rates).unconverted} foreign-price entries
        await a manual conversion rate.
      </p>
      {selected(state).map((p) => (
        <div key={p.id}>
          <h3>{p.name}</h3>
          <p>
            {p.priceDisplay} · {p.priceConfidence} ·{' '}
            {state.decisions[p.id]?.phase || 'Unscheduled'} ·{' '}
            {assessment(p, state.profile).state}
          </p>
          <p>{state.decisions[p.id]?.notes}</p>
        </div>
      ))}
      <InstallPrint state={state} />
    </section>
  );
}

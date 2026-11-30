import { useState, useRef } from 'react';
import {
  Download,
  Upload,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { useGarage } from '../lib/store';
import {
  products,
  excluded,
  defaultProfile,
  type Profile,
  assessment,
  researchFlags,
  initialState,
  migrateBackup,
  chosen,
  type MigratedBackup,
  exportBackup,
  download,
  csv,
  selected,
  themes,
  statusOf,
  STORAGE_KEY,
  safeUrl,
} from '../lib/model';
import { Field, Modal } from '../components/UI';
export function ProfileView() {
  const { state, update } = useGarage();
  const p = state.profile;
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) =>
    update((s) => ({ ...s, profile: { ...s.profile, [k]: v } }));
  const selects: Partial<Record<keyof Profile, string[]>> = {
    steering: ['RHD', 'LHD'],
    trim: ['Unknown', 'RWD', 'Long Range AWD', 'Performance'],
    processor: ['Unknown', 'AMD Ryzen', 'Intel'],
    hardware: ['Unknown', 'HW3', 'HW4'],
    wheels: ['Unknown', '19', '20', '21'],
    seats: ['Unknown', '5', '7'],
    console: ['Unknown', 'Original console', 'Refreshed sliding console'],
    interior: ['Black', 'White', 'Other'],
    exterior: [
      'Graphite',
      'Black',
      'Pearl white',
      'Blue',
      'Red',
      'Silver',
      'Other',
    ],
  };
  const names: Partial<Record<keyof Profile, string>> = {
    registration: 'Registration plate / year',
    buildMonth: 'Exact build month',
    steering: 'Steering',
    trim: 'Trim',
    processor: 'Infotainment processor',
    hardware: 'Autopilot hardware',
    wheels: 'Wheel size (inches)',
    seats: 'Number of seats',
    console: 'Centre-console generation',
    interior: 'Interior colour',
    exterior: 'Exterior colour',
  };
  const changed = products.filter(
    (x) => assessment(x, p).state === 'Incompatible/excluded',
  );
  return (
    <div className="profile-layout">
      <section className="panel">
        <p className="eyebrow">TARGET VEHICLE</p>
        <h2>Start with the exact car.</h2>
        <p className="muted">
          United Kingdom · Model Y pre-Juniper · 2020–2024 and applicable
          early-2025 cars · Type 2 AC / CCS2 DC. HW4 is a preference, not an
          assumed specification.
        </p>
        <div className="form-grid">
          {Object.entries(names).map(([key, label]) => (
            <Field key={key} label={label!}>
              {selects[key as keyof Profile] ? (
                <select
                  value={String(p[key as keyof Profile])}
                  onChange={(e) =>
                    set(key as keyof Profile, e.target.value as never)
                  }
                >
                  {selects[key as keyof Profile]!.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={key === 'buildMonth' ? 'month' : 'text'}
                  value={String(p[key as keyof Profile])}
                  onChange={(e) =>
                    set(key as keyof Profile, e.target.value as never)
                  }
                />
              )}
            </Field>
          ))}
        </div>
        <div className="check-list">
          {(
            [
              ['factoryRear', 'Factory rear screen (default No)'],
              ['aftermarketRear', 'Aftermarket rear screen installed'],
              ['commander', 'Existing compatible S3XY Commander'],
            ] as const
          ).map(([k, l]) => (
            <label className="check" key={k}>
              <input
                type="checkbox"
                checked={p[k]}
                onChange={(e) => set(k, e.target.checked)}
              />
              {l}
            </label>
          ))}
        </div>
        {p.factoryRear && (
          <p className="danger">
            A factory rear touchscreen conflicts with the target pre-Juniper
            profile. Verify the generation; this does not activate a rear-screen
            protector.
          </p>
        )}
        <Field label="Existing accessories">
          <textarea
            value={p.existing}
            onChange={(e) => set('existing', e.target.value)}
            placeholder="List hardware already fitted; only the structured Commander and rear-screen switches affect dependencies."
          />
        </Field>
        <Field label="Notes / VIN-check reminder">
          <textarea
            rows={4}
            value={p.notes}
            onChange={(e) => set('notes', e.target.value)}
          />
        </Field>
        <button
          onClick={() =>
            update((s) => ({ ...s, profile: { ...defaultProfile } }))
          }
        >
          Restore target profile
        </button>
      </section>
      <aside className="panel">
        <ShieldCheck size={32} className="accent" />
        <h2>Compatibility is a process.</h2>
        <p className="muted">
          A plate, trim or HW4 label cannot establish all accessory fitment.
          Supplied confirmations remain tied to the exact variants in the
          original record.
        </p>
        <h3>{changed.length} catalogue entries blocked by this profile</h3>
        {changed.map((p) => (
          <div className="mini-product" key={p.id}>
            <AlertTriangle size={16} />
            <div>
              <h3>{p.name}</h3>
              <p>{assessment(p, state.profile).note}</p>
            </div>
          </div>
        ))}
        <p className="muted">
          The 20 original exclusions remain separately preserved. Juniper-only
          and North-American charging products cannot be enabled by changing
          this profile.
        </p>
      </aside>
    </div>
  );
}
export function Research({
  openProduct,
}: {
  openProduct: (id: string) => void;
}) {
  const { state } = useGarage();
  const [filter, setFilter] = useState('All');
  const [areaFilter, setAreaFilter] = useState('');
  const [q, setQ] = useState('');
  const areas = [...new Set(products.map((p) => p.carArea))];
  const areaScoped = areaFilter
    ? products.filter((p) => p.carArea === areaFilter)
    : products;
  const verifiedCount = areaScoped.filter(
    (p) => p.priceConfidence === 'Previously verified',
  ).length;
  const quotedCount = areaScoped.filter(
    (p) => p.priceConfidence === 'Creator/video quote',
  ).length;
  const unknownCount = areaScoped.length - verifiedCount - quotedCount;
  const rows = areaScoped
    .filter(
    (p) =>
      researchFlags(p, state).length &&
      p.name.toLowerCase().includes(q.toLowerCase()) &&
      (filter === 'All' ||
        (filter === 'Missing price' && p.numericPrice === null) ||
        (filter === 'Missing link' && !p.productUrl) ||
        (filter === 'Has research note' && Boolean(state.research[p.id])) ||
        (filter === 'My shortlist' && chosen(p, state)) ||
        (filter === 'Needs fitment' &&
          assessment(p, state.profile).state !==
            'Confirmed from supplied information')),
    )
    // Shortlisted items first: they are the ones about to be bought.
    .sort((a, b) => Number(chosen(b, state)) - Number(chosen(a, state)));
  const shortlistGaps = rows.filter((p) => chosen(p, state)).length;
  return (
    <>
      <div className="toolbar">
        <input
          aria-label="Search research queue"
          placeholder="Search research queue…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          aria-label="Research filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {[
            'All',
            'My shortlist',
            'Missing price',
            'Missing link',
            'Needs fitment',
            'Has research note',
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label="Research area filter"
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
        >
          <option value="">Every vehicle area</option>
          {areas.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <span className="muted">
          {rows.length} research records
          {shortlistGaps > 0 && ` · ${shortlistGaps} on your shortlist, listed first`}
        </span>
      </div>
      <div className="research-summary" aria-label="Confidence breakdown">
        <span className="badge good">Verified: {verifiedCount}</span>
        <span className="badge accent">Quoted: {quotedCount}</span>
        <span className="badge">Unknown: {unknownCount}</span>
      </div>
      <p className="muted">
        Original source information is immutable. Enter separate findings in
        each product’s details; a note never silently promotes fitment or
        replaces supplied totals.
      </p>
      <div className="heatmap" aria-label="Research confidence by product">
        {areaScoped.map((p) => (
          <button
            title={`${p.name} (${p.carArea}): ${p.priceConfidence}`}
            aria-label={`Research ${p.name}`}
            className={
              p.priceConfidence === 'Previously verified'
                ? 'verified'
                : p.priceConfidence === 'Creator/video quote'
                  ? 'quoted'
                  : 'unknown'
            }
            key={p.id}
            onClick={() => openProduct(p.id)}
          />
        ))}
      </div>
      <div className="legend">
        <span className="good">Previously verified</span>
        <span className="accent">Creator/video quote</span>
        <span className="muted">Unknown provenance / price</span>
      </div>
      <div className="research-list">
        {rows.map((p) => (
          <article key={p.id}>
            <div>
              <button
                className="product-name"
                onClick={() => openProduct(p.id)}
              >
                {p.name}
              </button>
              {chosen(p, state) && (
                <span className="badge accent">On your shortlist</span>
              )}
              <p className="small">{researchFlags(p, state).join(' · ')}</p>
              {state.research[p.id] && (
                <p className="research-note">
                  {state.research[p.id].confidence} ·{' '}
                  {state.research[p.id].price || 'Price not entered'} ·{' '}
                  {state.research[p.id].date || 'Date not entered'} ·{' '}
                  {state.research[p.id].fitment}
                </p>
              )}
            </div>
            <button onClick={() => openProduct(p.id)}>Add findings</button>
          </article>
        ))}
      </div>
    </>
  );
}
export function ExcludedView({
  openProduct,
}: {
  openProduct: (id: string) => void;
}) {
  const { state } = useGarage();
  const dynamic = products.filter(
    (p) =>
      assessment(p, state.profile).state === 'Incompatible/excluded' ||
      ['Rejected', 'Excluded'].includes(statusOf(p, state)),
  );
  return (
    <>
      <div className="callout warning">
        <AlertTriangle />
        <div>
          <h3>Keep the alternatives. Protect the shortlist.</h3>
          <p>
            {excluded.length} original exclusions are locked for this UK
            pre-Juniper target. Dynamic exclusions and your rejected options
            stay below, with their original records intact.
          </p>
        </div>
      </div>
      <div className="excluded-grid">
        {excluded.map((p) => (
          <article className="excluded-card" key={p.id}>
            <span className="badge danger">Supplied exclusion</span>
            <h3>{p.name}</h3>
            <p>{p.reason}</p>
            {p.productUrl && (
              <a href={p.productUrl} target="_blank" rel="noopener noreferrer">
                Original link <ExternalLink size={13} />
              </a>
            )}
          </article>
        ))}
      </div>
      <h2 className="spaced">
        Profile exclusions & rejected alternatives · {dynamic.length}
      </h2>
      {dynamic.map((p) => (
        <div className="research-list" key={p.id}>
          <article>
            <div>
              <h3>{p.name}</h3>
              <p>
                {['Rejected', 'Excluded'].includes(statusOf(p, state))
                  ? `User status: ${statusOf(p, state)}`
                  : assessment(p, state.profile).note}
              </p>
            </div>
            <button onClick={() => openProduct(p.id)}>Review record</button>
          </article>
        </div>
      ))}
    </>
  );
}
export function Settings() {
  const { state, update, notice, resumeSaves } = useGarage();
  const [reset, setReset] = useState<'decisions' | 'factory' | null>(null);
  const [staged, setStaged] = useState<MigratedBackup | null>(null);
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <div className="settings-grid">
        <section className="panel">
          <p className="eyebrow">YOUR STUDIO</p>
          <h2>Appearance & conversion.</h2>
          <Field label="Theme">
            <select
              value={state.theme}
              onChange={(e) =>
                update((s) => ({
                  ...s,
                  theme: e.target.value as typeof s.theme,
                }))
              }
            >
              {themes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <h3>Manual currency rates</h3>
          <p className="muted">
            Enter pounds per 1 foreign-currency unit. Leave empty to keep those
            prices out of estimated GBP totals. No live exchange-rate service is
            used.
          </p>
          {(['USD', 'EUR'] as const).map((c) => (
            <Field key={c} label={`1 ${c} → GBP`}>
              <input
                type="number"
                step="0.001"
                min="0.001"
                max="100"
                placeholder="Not set"
                value={state.rates[c] ?? ''}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  update((s) => ({
                    ...s,
                    rates: {
                      ...s.rates,
                      [c]: e.target.value && n > 0 && n <= 100 ? n : null,
                    },
                  }));
                }}
              />
            </Field>
          ))}
          <p className="small">
            Original prices, currencies and price-confidence labels always
            remain visible.
          </p>
          <h3>Browser assistant access</h3>
          <label className="check">
            <input
              type="checkbox"
              checked={Boolean(state.assistantAccess)}
              onChange={(e) =>
                update((s) => ({ ...s, assistantAccess: e.target.checked }))
              }
            />
            Let a browser assistant read my build
          </label>
          <p className="small">
            Off by default. When on, and only in browsers that support WebMCP,
            the page offers one read-only tool that shares your vehicle profile
            (including registration and notes), the names of selected
            accessories and your totals. Nothing is sent anywhere unless an
            assistant in your browser calls it.
          </p>
        </section>
        <section className="panel">
          <p className="eyebrow">LOCAL DATA / YOUR CONTROL</p>
          <h2>A private, portable garage.</h2>
          <p className="muted">
            Your decisions, vehicle profile, research and designs live in this
            browser’s localStorage for this exact address. Localhost ports,
            Tailscale addresses and the Vercel site each keep separate
            storage: export a JSON backup here and import it on the other
            address to move your garage. Export a backup before clearing
            browser data.
          </p>
          <div className="settings-actions">
            <button
              className="primary"
              onClick={() => {
                download('vesper-garage-backup.json', exportBackup(state));
                notice('Complete backup exported');
              }}
            >
              <Download size={16} /> Export all data to JSON
            </button>
            <button onClick={() => input.current?.click()}>
              <Upload size={16} /> Import JSON backup
            </button>
            <button
              onClick={() =>
                download(
                  'vesper-shopping-list.csv',
                  csv(selected(state), state),
                  'text/csv;charset=utf-8',
                )
              }
            >
              Export shopping list CSV
            </button>
            <button onClick={() => window.print()}>Print build summary</button>
          </div>
          <input
            hidden
            ref={input}
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                if (file.size > 40000000)
                  throw new Error('Backup exceeds 40 MB');
                setStaged(migrateBackup(await file.text()));
              } catch (err) {
                notice(
                  `Import rejected: ${err instanceof Error ? err.message : 'invalid JSON'}`,
                );
              }
              e.target.value = '';
            }}
          />
          <p className="small">
            Backup imports validate the profile, rates and image formats, and
            reconcile older backups with the current catalogue: your rankings
            are kept, new products are added and anything retired is listed
            before you restore. The bundled canonical inventory stays intact.
            Backups are plain JSON, not encrypted or signed.
          </p>
          <div className="reset-actions">
            <button onClick={() => setReset('decisions')}>
              Reset only user decisions
            </button>
            <button onClick={() => setReset('factory')}>
              Full factory reset
            </button>
          </div>
        </section>
      </div>
      {staged && (
        <Modal title="Restore this backup?" onClose={() => setStaged(null)}>
          <p>
            {Object.keys(staged.state.decisions).length} decisions ·{' '}
            {Object.keys(staged.state.winners).length} winners ·{' '}
            {staged.state.designs.length} saved designs.
          </p>
          {staged.notes.length > 0 && (
            <ul className="small">
              {staged.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
          <p>
            This replaces current local decisions and settings. Download your
            current backup first if you want to keep both.
          </p>
          <button
            onClick={() =>
              download('vesper-before-import.json', exportBackup(state))
            }
          >
            Export current backup
          </button>
          <button
            className="primary"
            onClick={() => {
              update(() => ({ ...staged.state, appearanceVersion: 1 }));
              resumeSaves();
              setStaged(null);
              notice('Backup restored');
            }}
          >
            Restore backup
          </button>
        </Modal>
      )}
      {reset && (
        <Modal
          title={
            reset === 'factory'
              ? 'Reset the entire garage?'
              : 'Reset user decisions?'
          }
          onClose={() => setReset(null)}
        >
          <p>
            {reset === 'factory'
              ? 'This removes decisions, profile changes, research notes, saved designs and settings from this browser.'
              : 'This clears statuses, phases, winners, custom rankings, product notes and installation checklists. Profile, settings, research and saved designs stay.'}
          </p>
          <button onClick={() => setReset(null)}>Cancel</button>
          <button
            className="primary"
            onClick={() => {
              update((s) =>
                reset === 'factory'
                  ? initialState()
                  : {
                      ...s,
                      decisions: {},
                      winners: {},
                      rankings: {},
                      installChecks: {},
                      allowDuplicates: false,
                    },
              );
              if (reset === 'factory') resumeSaves();
              setReset(null);
              notice('Reset complete');
            }}
          >
            Confirm reset
          </button>
        </Modal>
      )}
      <div className="panel spaced">
        <h3>Data integrity</h3>
        <p className="muted">
          No tracker, login, upload endpoint, cloud database, live feed or
          remote font. Canonical snapshot dated 6 September 2026. External
          supplier links open only when clicked. Local storage key:{' '}
          {STORAGE_KEY}.
        </p>
        <p className="small">
          Researched URLs are supplemental evidence, not automatically trusted
          source facts.{' '}
          {Object.values(state.research).filter((r) => r.url && !safeUrl(r.url))
            .length > 0
            ? 'One or more research URLs need a valid http/https address.'
            : ''}
        </p>
      </div>
    </>
  );
}

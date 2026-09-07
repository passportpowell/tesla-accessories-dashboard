import { useState, useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  CircleDot,
  LayoutGrid,
  SlidersHorizontal,
  CarFront,
  Layers,
  Sparkles,
  Wrench,
  Network,
  ScanLine,
  FlaskConical,
  ShieldX,
  Settings2,
  GitCompareArrows,
  Activity,
  ArrowRight,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { VehicleOptions } from './components/VehicleOptions';
import {
  previewViewForProduct,
  vehicleViews,
  areaForView,
  viewForArea,
  fittingView,
} from './lib/vehiclePlacement';
import { type Product } from './lib/model';
import { Car, areas } from './components/Car';
import { Provider, useGarage } from './lib/store';
import {
  products,
  excluded,
  categories,
  modes,
  themes,
  selected,
  usable,
  assessment,
  totals,
  money,
  firstWaveNames,
  conflicts,
} from './lib/model';
import {
  Catalogue,
  Decisions,
  ProductDetail,
  Compare,
} from './features/Catalogue';
import {
  Planner,
  Install,
  Relationships,
  DNA,
  ConflictWarnings,
  PrintSummary,
} from './features/Planning';
import { Studio } from './features/Studio';
import {
  ProfileView,
  Research,
  ExcludedView,
  Settings,
} from './features/Settings';
import { SectionTitle } from './components/UI';
const navigation = [
  ['Garage', CircleDot],
  ['Vehicle profile', CarFront],
  ['Car map', ScanLine],
  ['Catalogue', LayoutGrid],
  ['Decisions', Layers],
  ['My build', SlidersHorizontal],
  ['Relationships', Network],
  ['Install weekend', Wrench],
  ['Puddle studio', Sparkles],
  ['Build DNA', Activity],
  ['Research queue', FlaskConical],
  ['Excluded', ShieldX],
  ['Settings & backup', Settings2],
] as const;
const views = vehicleViews;
const titles: Record<string, [string, string]> = {
  Garage: [
    'Your next chapter.',
    'Model Y, made yours. Every detail with a purpose.',
  ],
  'Vehicle profile': [
    'The car comes first.',
    'One exact vehicle. A much clearer set of decisions.',
  ],
  'Car map': [
    'Explore every detail.',
    'Follow a hotspot from the car to the choices that belong there.',
  ],
  Catalogue: [
    'Consider every possibility.',
    'All supplied options, with their evidence and alternatives intact.',
  ],
  Decisions: [
    'One area. Your answer.',
    'Compare the trade-offs. Change the order. Choose your winner.',
  ],
  'My build': [
    'A build with intention.',
    'From first-day essentials to the details worth waiting for.',
  ],
  Relationships: [
    'See the bigger picture.',
    'Discover what competes, connects, complements or replaces.',
  ],
  'Install weekend': [
    'Make a weekend of it.',
    'A considered sequence, grouped around the way the car comes together.',
  ],
  'Puddle studio': [
    'Leave your signature.',
    'An arrival that feels unmistakably yours.',
  ],
  'Build DNA': [
    'What makes it yours.',
    'Practicality, technology and a coherent material language.',
  ],
  'Research queue': [
    'Close the knowledge gaps.',
    'Good decisions start where assumptions end.',
  ],
  Excluded: [
    'Kept out, kept in view.',
    'Wrong generation, wrong market or simply not your choice.',
  ],
  'Settings & backup': [
    'Your garage, your rules.',
    'A local home for every decision and every detail.',
  ],
};
function Workspace() {
  const { state, update, notice } = useGarage();
  const [page, setPage] = useState(
    () => decodeURIComponent(location.hash.slice(1)) || 'Garage',
  );
  useEffect(() => {
    if (page === 'Car map')
      requestAnimationFrame(() =>
        document
          .querySelector('.map-workspace')
          ?.scrollIntoView({ block: 'start', behavior: 'instant' }),
      );
  }, [page]);
  const [area, setArea] = useState('Exterior');
  const [optionScope, setOptionScope] = useState<'recommended' | 'area'>(
    'recommended',
  );
  const [focusedProduct, setFocusedProduct] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);
  function focusProduct(p: Product) {
    setFocusedProduct(p.id);
    setFocusRequest((value) => value + 1);
    const nextView = previewViewForProduct(p, view);
    setArea(areaForView(nextView));
    setView(nextView);
  }
  const [view, setView] = useState('Exterior side');
  const [tag, setTag] = useState('');
  const [detail, setDetail] = useState<string | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [filterArea, setFilterArea] = useState('');
  const main = useRef<HTMLElement>(null);
  function navigate(to: string) {
    setPage(to);
    location.hash = encodeURIComponent(to);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  useEffect(() => {
    const onHash = () => {
      const name = decodeURIComponent(location.hash.slice(1));
      setPage(navigation.some(([n]) => n === name) ? name : 'Garage');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const actions = {
    compare,
    toggleCompare: (id: string) => {
      if (compare.includes(id)) {
        setCompare(compare.filter((x) => x !== id));
        return;
      }
      if (compare.length >= 4) {
        notice('Compare up to four products. Remove an option first.');
        return;
      }
      setCompare([...compare, id]);
    },
    openProduct: (id: string) => setDetail(id),
  };
  const chosenItems = selected(state);
  const active = products.filter((p) => usable(p, state));
  const total = totals(chosenItems, state.rates);
  function changeView(v: string) {
    setFocusedProduct(null);
    setView(v);
    setArea(areaForView(v));
  }
  const stateRef = useRef(state);
  stateRef.current = state;
  useEffect(() => {
    const context = (
      document as Document & {
        modelContext?: {
          registerTool: (
            tool: {
              name: string;
              description: string;
              inputSchema: object;
              annotations: { readOnlyHint: boolean };
              execute: (input: unknown) => unknown;
            },
            options: { signal: AbortSignal },
          ) => unknown;
        };
      }
    ).modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();
    try {
      void Promise.resolve(
        context.registerTool(
          {
            name: 'read_garage_build',
            description:
              'Read the current selected accessories, exact vehicle profile and totals.',
            inputSchema: {
              type: 'object',
              properties: {},
              additionalProperties: false,
            },
            annotations: { readOnlyHint: true },
            execute: (input: unknown) => {
              if (
                !input ||
                typeof input !== 'object' ||
                Array.isArray(input) ||
                Object.keys(input).length > 0
              ) {
                throw new Error(
                  'read_garage_build accepts only an empty object.',
                );
              }
              return {
                profile: stateRef.current.profile,
                selected: selected(stateRef.current).map((p) => ({
                  id: p.id,
                  name: p.name,
                })),
                totals: totals(
                  selected(stateRef.current),
                  stateRef.current.rates,
                ),
              };
            },
          },
          { signal: lifecycle.signal },
        ),
      ).catch(() => {
        // Optional registration may reject when React remounts or the page closes.
      });
    } catch {
      /* Optional browser capability. */
    }
    return () => lifecycle.abort();
  }, []);
  function map() {
    return (
      <>
        <div className="garage-grid map-workspace">
          <section className="showroom">
            <div className="showroom-heading">
              <span className="eyebrow">01 / YOUR MODEL Y</span>
              <span className="badge">
                PRE-JUNIPER · UK · {state.profile.steering}
              </span>
            </div>
            <div className="vehicle-title">
              Long journeys.
              <br />
              <em>Personal details.</em>
            </div>
            <div className="view-switch">
              {(page === 'Garage' ? views.slice(0, 6) : views).map((v) => (
                <button
                  key={v}
                  className={v === view ? 'active' : ''}
                  onClick={() => changeView(v)}
                >
                  {v}
                </button>
              ))}
              {page === 'Garage' && (
                <button onClick={() => navigate('Car map')}>
                  All views <ArrowUpRight size={13} />
                </button>
              )}
            </div>
            <Car
              area={area}
              setArea={(next) => changeView(viewForArea(next))}
              view={view}
              lit={chosenItems.map((p) => p.carArea)}
              focusedProduct={focusedProduct}
              focusRequest={focusRequest}
              selectedProducts={chosenItems}
              openProduct={actions.openProduct}
              focusProduct={focusProduct}
            />
          </section>
          <VehicleOptions
            tag={tag}
            area={area}
            view={view}
            scope={optionScope}
            setScope={setOptionScope}
            focusedId={focusedProduct}
            focusProduct={focusProduct}
            openProduct={actions.openProduct}
          />
        </div>
        {page === 'Car map' && (
          <>
            <div className="area-pills">
              {areas.map((a) => (
                <button
                  className={a === area ? 'active' : ''}
                  key={a}
                  onClick={() => changeView(viewForArea(a))}
                >
                  {a}{' '}
                  <span>
                    {chosenItems.filter(
                      (p) => areaForView(fittingView(p)) === a,
                    ).length || ''}
                  </span>
                </button>
              ))}
            </div>
            <div className="filter-row">
              <span className="muted">Show:</span>
              {[
                '',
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
              ].map((t) => (
                <button
                  className={tag === t ? 'active' : ''}
                  key={t}
                  onClick={() => setTag(t)}
                >
                  {t || 'All'}
                </button>
              ))}
            </div>
            <p className="muted">
              Your selections update the vehicle automatically. Frunk and boot
              have dedicated open-compartment views. Supported accessories are
              composited onto the image; others remain labelled product
              references.
            </p>
          </>
        )}
      </>
    );
  }
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to main content
      </a>
      <div className={`app ${state.sidebarCollapsed ? 'nav-collapsed' : ''}`}>
        <aside className="sidebar" aria-label="Main navigation">
          <button
            className="sidebar-toggle"
            aria-label={
              state.sidebarCollapsed
                ? 'Expand navigation'
                : 'Collapse navigation'
            }
            aria-expanded={!state.sidebarCollapsed}
            onClick={() =>
              update((s) => ({ ...s, sidebarCollapsed: !s.sidebarCollapsed }))
            }
          >
            {state.sidebarCollapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}
            <span className="nav-label">Collapse</span>
          </button>
          <div className="brand">
            <span className="mark">V</span>
            <div>
              VESPER<small>GARAGE ATELIER</small>
            </div>
          </div>
          <p className="eyebrow">YOUR PRIVATE GARAGE</p>
          {navigation.map(([name, Icon]) => (
            <button
              key={name}
              aria-label={name}
              title={name}
              aria-current={page === name ? 'page' : undefined}
              className={page === name ? 'active' : ''}
              onClick={() => navigate(name)}
            >
              <Icon size={17} />
              <span className="nav-label">{name}</span>
              {name === 'Research queue' && (
                <span className="nav-count" aria-hidden="true">
                  {products.filter((p) => p.numericPrice === null).length}
                </span>
              )}
            </button>
          ))}
          <div className="sidebar-foot">
            <span className="status-dot" /> LOCAL & PRIVATE
            <small>
              United Kingdom · RHD
              <br />
              Pre-Juniper Model Y
            </small>
          </div>
        </aside>
        <main ref={main} id="main-content" tabIndex={-1}>
          <header>
            <span>
              THE GARAGE <i>/</i> {page.toUpperCase()}
            </span>
            <div className="header-controls">
              <select
                aria-label="Select theme"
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
              <span className="local-tag">
                <CircleDot size={14} /> Local workspace
              </span>
            </div>
          </header>
          <section className="page">
            <div className="page-heading">
              <div>
                <p className="eyebrow">
                  {page === 'Garage'
                    ? 'A BUILD, CONSIDERED.'
                    : 'VESPER / ' + page.toUpperCase()}
                </p>
                <h1>{titles[page]?.[0] || titles.Garage[0]}</h1>
                <p className="muted">{titles[page]?.[1] || ''}</p>
              </div>
              {page === 'Garage' ? (
                <button
                  className="primary"
                  onClick={() => {
                    setFilterArea('');
                    navigate('Catalogue');
                  }}
                >
                  Explore {products.length} options <ArrowUpRight size={17} />
                </button>
              ) : (
                <button onClick={() => setCompareOpen(true)}>
                  <GitCompareArrows size={16} /> Compare {compare.length}/4
                </button>
              )}
            </div>
            {['Garage', 'Catalogue', 'Decisions', 'Car map'].includes(page) && (
              <div className="mode-bar">
                <span className="eyebrow">BUILD LENS</span>
                <select
                  aria-label="Build mode"
                  value={state.mode}
                  onChange={(e) =>
                    update((s) => ({ ...s, mode: e.target.value }))
                  }
                >
                  {modes.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
                <span className="muted">
                  Highlights possibilities. Your decisions stay yours.
                </span>
              </div>
            )}
            {page === 'Garage' && (
              <>
                {map()}
                <div className="stats">
                  {[
                    [active.length, 'Available options'],
                    [categories.length, 'Decision groups'],
                    [
                      excluded.length +
                        products.filter(
                          (p) =>
                            assessment(p, state.profile).state ===
                            'Incompatible/excluded',
                        ).length,
                      'Excluded / incompatible',
                    ],
                    [Object.keys(state.winners).length, 'Personal winners'],
                  ].map(([v, l]) => (
                    <div key={l}>
                      <span>{v}</span>
                      <p>{l}</p>
                    </div>
                  ))}
                </div>
                <div className="home-lower">
                  <section>
                    <SectionTitle
                      kicker="A THOUGHTFUL START"
                      title="The first wave."
                      action={
                        <span className="badge">Editable recommendations</span>
                      }
                    />
                    <p className="muted">
                      A starting conversation, not a purchase decision. Review
                      each option before adding it. The S3XY Knob bundle may
                      duplicate the Dash’s Commander; choose a suitable
                      standalone variant through research.
                    </p>
                    <div className="first-wave">
                      {firstWaveNames.map((name, i) => {
                        const p = products.find((p) => p.name === name);
                        return p ? (
                          <button key={p.id} onClick={() => setDetail(p.id)}>
                            <span className="rank">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span>
                              {p.name}
                              <small>{p.carArea}</small>
                            </span>
                            <ArrowUpRight size={15} />
                          </button>
                        ) : null;
                      })}
                    </div>
                    <div className="callout">
                      <div>
                        <h3>Later, if it serves the journey.</h3>
                        <p className="muted">
                          Side-cubby fridge · Binize rear display · full power
                          frunk · rim protection · spoiler and mirror caps ·
                          Screenmate · Powermate only after exact vehicle
                          confirmation.
                        </p>
                      </div>
                    </div>
                  </section>
                  <aside>
                    <section className="panel">
                      <p className="eyebrow">THE CURRENT BUILD</p>
                      <h2>{chosenItems.length} considered additions</h2>
                      <div className="compact-cost">
                        <strong>{money(total.knownGBP)}</strong>
                        <span>known GBP</span>
                      </div>
                      <p className="muted">
                        + {money(total.estimated)} converted estimate
                      </p>
                      <p className="small">
                        Original currencies:{' '}
                        {Object.entries(total.sums)
                          .map(([c, n]) => money(n, c))
                          .join(' / ')}
                      </p>
                      <p className="muted">
                        {total.unknown} unknown prices in your build ·{' '}
                        {products.filter((p) => p.numericPrice === null).length}{' '}
                        across the inventory
                      </p>
                      <button
                        className="text-button"
                        onClick={() => navigate('My build')}
                      >
                        Open your build <ArrowRight size={15} />
                      </button>
                    </section>
                    <section className="panel spaced">
                      <p className="eyebrow">CONFIDENCE, NOT ASSUMPTIONS</p>
                      <h3>
                        {
                          chosenItems.filter(
                            (p) =>
                              assessment(p, state.profile).state ===
                              'Confirmed from supplied information',
                          ).length
                        }{' '}
                        / {chosenItems.length} chosen entries confirmed from
                        supplied information
                      </h3>
                      <p className="muted">
                        Exact variant checks remain essential.{' '}
                        {conflicts(state).length} duplication warnings.
                      </p>
                      <p className="muted">
                        {new Set(chosenItems.map((p) => p.carArea)).size}{' '}
                        installation area groups planned
                      </p>
                      <button
                        className="text-button"
                        onClick={() => navigate('Install weekend')}
                      >
                        Shape your install weekend <ArrowRight size={15} />
                      </button>
                    </section>
                  </aside>
                </div>
                <ConflictWarnings />
              </>
            )}
            {page === 'Car map' && map()}
            {page === 'Vehicle profile' && <ProfileView />}
            {page === 'Catalogue' && (
              <Catalogue
                key={filterArea}
                {...actions}
                initialArea={filterArea}
              />
            )}{' '}
            {page === 'Decisions' && <Decisions {...actions} />}{' '}
            {page === 'My build' && <Planner openProduct={setDetail} />}{' '}
            {page === 'Relationships' && (
              <Relationships openProduct={setDetail} />
            )}{' '}
            {page === 'Install weekend' && <Install openProduct={setDetail} />}{' '}
            {page === 'Puddle studio' && <Studio />}{' '}
            {page === 'Build DNA' && <DNA />}{' '}
            {page === 'Research queue' && <Research openProduct={setDetail} />}{' '}
            {page === 'Excluded' && <ExcludedView openProduct={setDetail} />}{' '}
            {page === 'Settings & backup' && <Settings />}
            <footer>
              <span>
                VESPER GARAGE <i> / </i> MODEL Y ATELIER
              </span>
              <span>
                Supplied evidence · 6 September 2026 · Prices are not live
              </span>
            </footer>
          </section>
        </main>
      </div>
      {compare.length > 0 && !compareOpen && (
        <button className="compare-float" onClick={() => setCompareOpen(true)}>
          <GitCompareArrows size={18} /> Compare {compare.length} options{' '}
          <ArrowUpRight size={16} />
        </button>
      )}
      {compareOpen && (
        <Compare
          ids={compare}
          onClose={() => setCompareOpen(false)}
          remove={actions.toggleCompare}
          openProduct={(id) => {
            setCompareOpen(false);
            setDetail(id);
          }}
        />
      )}
      {detail && (
        <ProductDetail
          id={detail}
          onClose={() => setDetail(null)}
          toggleCompare={actions.toggleCompare}
          compare={compare}
        />
      )}
      <PrintSummary state={state} />
    </>
  );
}
export default function App() {
  return (
    <Provider>
      <Workspace />
    </Provider>
  );
}

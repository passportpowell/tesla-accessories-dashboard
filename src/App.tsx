import { lazy, Suspense, useState, useEffect, useRef } from 'react';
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
  Search,
} from 'lucide-react';
import { CommandPalette } from './components/CommandPalette';
import { buildChallengePackage } from './lib/challenge';
import { parseRoute, routeHash } from './lib/route';
import { VehicleOptions } from './components/VehicleOptions';
import {
  previewViewForProduct,
  vehicleViews,
  areaForView,
  viewForArea,
  fittingView,
} from './lib/vehiclePlacement';
import { type Product } from './lib/model';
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
  fitmentGaps,
  totals,
  money,
  firstWaveNames,
  conflicts,
  setStatus,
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
import { SectionTitle } from './components/UI';

const Studio = lazy(() =>
  import('./features/Studio').then((module) => ({ default: module.Studio })),
);
const loadSettings = () => import('./features/Settings');
const Car3D = lazy(() =>
  import('./components/Car3D').then((module) => ({ default: module.Car3D })),
);
const ProfileView = lazy(() =>
  loadSettings().then((module) => ({ default: module.ProfileView })),
);
const Research = lazy(() =>
  loadSettings().then((module) => ({ default: module.Research })),
);
const ExcludedView = lazy(() =>
  loadSettings().then((module) => ({ default: module.ExcludedView })),
);
const Settings = lazy(() =>
  loadSettings().then((module) => ({ default: module.Settings })),
);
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
const pageNames: string[] = navigation.map(([name]) => name);
const quickPages = navigation.filter(([name]) =>
  ['Garage', 'Catalogue', 'My build'].includes(name),
);
const views = vehicleViews;
const areas = [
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
  const [showAllChallengeExclusions, setShowAllChallengeExclusions] = useState(false);
  const [page, setPage] = useState(() =>
    parseRoute(location.hash, pageNames),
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
    'area',
  );
  const [focusedProduct, setFocusedProduct] = useState<string | null>(null);
  function focusProduct(p: Product) {
    setFocusedProduct(p.id);
    const nextView = previewViewForProduct(p, view);
    setArea(areaForView(nextView));
    setView(nextView);
  }
  const [view, setView] = useState('Exterior side');
  const [tag, setTag] = useState('');
  const [detail, setDetail] = useState<string | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [filterArea, setFilterArea] = useState('');
  const main = useRef<HTMLElement>(null);
  function navigate(to: string) {
    setPage(to);
    location.hash = routeHash(to);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  useEffect(() => {
    const onHash = () => setPage(parseRoute(location.hash, pageNames));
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
  const challengeCap = state.budget;
  const challenge = buildChallengePackage(state, challengeCap);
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
    if (!state.assistantAccess || !context?.registerTool) return;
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
  }, [state.assistantAccess]);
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
                  aria-pressed={v === view}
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
            <Suspense
              fallback={
                <p className="studio-loading-message" role="status">
                  Loading the 360° Interactive Studio…
                </p>
              }
            >
              <Car3D
                setArea={(next) => changeView(viewForArea(next))}
                view={view}
                selectedProducts={chosenItems}
                focusProduct={focusProduct}
              />
            </Suspense>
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
              Accessories with a 3D design preview appear on the vehicle when
              selected. Frunk and boot have dedicated open-compartment views.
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
              <button
                type="button"
                className="command-trigger"
                aria-label="Search commands and accessories"
                onClick={() => setCmdOpen(true)}
              >
                <Search size={14} aria-hidden="true" />
                <span>Search</span>
                <kbd>Ctrl K</kbd>
              </button>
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
                    <section
                      className="panel challenge-panel"
                      aria-label="Essentials budget challenge"
                    >
                      <p className="eyebrow">
                        {money(challengeCap)} ESSENTIALS CHALLENGE
                      </p>
                      <h3>Non-overlapping starter shortlist</h3>
                      <p className="muted">
                        Preview of high-priority protection, storage and
                        essential additions that fit within your{' '}
                        {money(challengeCap)} target alongside existing picks.
                      </p>
                      <div className="challenge-numbers">
                        <strong>{money(challenge.knownGBP)}</strong>
                        <span>
                          known GBP across {challenge.items.length} candidates ·{' '}
                          {money(challenge.remainingGBP)} headroom
                        </span>
                      </div>
                      {challenge.estimatedGBP > 0 && (
                        <p className="small">
                          Includes {money(challenge.estimatedGBP)} converted estimate.
                        </p>
                      )}
                      {challenge.items.length > 0 ? (
                        <ul className="challenge-preview-list">
                          {challenge.items.map((entry) => (
                            <li key={entry.product.id}>
                              <div>
                                <button
                                  type="button"
                                  className="product-name"
                                  onClick={() => setDetail(entry.product.id)}
                                >
                                  {entry.product.name}
                                </button>
                                <p className="small">
                                  {fitmentGaps(entry.product, state.profile).join(' · ') ||
                                    assessment(entry.product, state.profile).state}
                                </p>
                              </div>
                              <span>
                                {entry.isEstimate ? '~' : ''}
                                {money(entry.gbpCost)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="small">
                          {challengeCap <= 0
                            ? 'Set a budget in My build to see a starter shortlist.'
                            : 'No remaining priced candidates fit inside this budget headroom without overlapping your existing selections.'}
                        </p>
                      )}
                      {challenge.excluded.length > 0 && (
                        <details className="challenge-excluded">
                          <summary>
                            Why {challenge.excluded.length} other options were
                            left out
                          </summary>
                          <ul>
                            {(showAllChallengeExclusions
                              ? challenge.excluded
                              : challenge.excluded.slice(0, 12)
                            ).map((e) => (
                              <li key={e.product.id}>
                                <button
                                  type="button"
                                  className="product-name"
                                  onClick={() => setDetail(e.product.id)}
                                >
                                  {e.product.name}
                                </button>
                                <span>{e.reason}</span>
                              </li>
                            ))}
                          </ul>
                          {challenge.excluded.length > 12 && (
                            <button
                              type="button"
                              aria-expanded={showAllChallengeExclusions}
                              onClick={() => setShowAllChallengeExclusions((show) => !show)}
                            >
                              {showAllChallengeExclusions
                                ? 'Show fewer reasons'
                                : `Show ${challenge.excluded.length - 12} more reasons`}
                            </button>
                          )}
                        </details>
                      )}
                      <div className="challenge-actions">
                        <button
                          type="button"
                          className="primary"
                          disabled={challenge.items.length === 0}
                          onClick={() => {
                            update((s) =>
                              challenge.items.reduce(
                                (acc, entry) =>
                                  setStatus(
                                    acc,
                                    entry.product.id,
                                    'Plan to buy',
                                  ),
                                s,
                              ),
                            );
                            notice(
                              `Added ${challenge.items.length} challenge starters to Plan to buy`,
                            );
                          }}
                        >
                          Add {challenge.items.length} starters to Plan to buy
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('My build')}
                        >
                          Open budget planner
                        </button>
                      </div>
                    </section>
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
            {page === 'Build DNA' && <DNA />}{' '}
            <Suspense
              fallback={<p className="muted" role="status">Loading {page.toLowerCase()}…</p>}
            >
              {page === 'Vehicle profile' && <ProfileView />}
              {page === 'Puddle studio' && <Studio />}
              {page === 'Research queue' && <Research openProduct={setDetail} />}
              {page === 'Excluded' && <ExcludedView openProduct={setDetail} />}
              {page === 'Settings & backup' && <Settings />}
            </Suspense>
            <footer>
              <span>
                VESPER GARAGE <i> / </i> MODEL Y ATELIER
              </span>
              <div className="footer-meta">
                <span>
                  Supplied evidence · 6 September 2026 · Prices are not live
                </span>
                <span className="build-id" title="Source commit for this build">
                  Build {__BUILD_SHA__}
                </span>
                <a
                  className="github-badge-link"
                  href="https://www.passportpowell.com/card"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="PassportPowell profile and GitHub"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                  </svg>
                  <span>GitHub</span>
                </a>
              </div>
            </footer>
          </section>
        </main>
      </div>
      <nav className="mobile-quickbar" aria-label="Quick navigation">
        {quickPages.map(([name, Icon]) => (
          <button
            key={name}
            type="button"
            aria-current={page === name ? 'page' : undefined}
            onClick={() => navigate(name)}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{name}</span>
          </button>
        ))}
        <button
          type="button"
          disabled={!compare.length}
          onClick={() => setCompareOpen(true)}
        >
          <GitCompareArrows size={18} aria-hidden="true" />
          <span>Compare{compare.length ? ` ${compare.length}` : ''}</span>
        </button>
        <button type="button" onClick={() => setCmdOpen(true)}>
          <Search size={18} aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>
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
      <CommandPalette
        open={cmdOpen}
        onOpenChange={setCmdOpen}
        pages={navigation.map(([name]) => name)}
        onNavigate={navigate}
        onOpenProduct={setDetail}
      />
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

import { seedRecommendations } from './recommendations';
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { download, initialState, saveState, type State } from './model';
import { readRecoveryPayload, readStoredGarage } from './persistence';
type Context = {
  state: State;
  update: (fn: (s: State) => State) => void;
  notice: (message: string) => void;
  /** True while an unreadable saved garage is protected from automatic saves. */
  savesPaused: boolean;
  /** Re-enables saving after the owner restores a backup or chooses to start fresh. */
  resumeSaves: () => void;
};
const Store = createContext<Context | null>(null);
export function Provider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => {
    const stored = readStoredGarage();
    return {
      state: seedRecommendations(stored.state),
      paused: stored.savesPaused,
      error: stored.savesPaused
        ? ''
        : stored.notes.length
          ? 'Saved garage updated for catalogue changes: ' + stored.notes.join(' ')
          : '',
    };
  });
  const [state, setState] = useState(initial.state);
  const [message, setMessage] = useState(initial.error);
  const [savesPaused, setSavesPaused] = useState(initial.paused);
  const [dirty, setDirty] = useState(!initial.paused);
  const [saveError, setSaveError] = useState('');
  const resumeSaves = useCallback(() => {
    setSavesPaused(false);
    setDirty(true);
  }, []);
  useEffect(() => {
    if (
      (!state.recommendationsSeed ||
        !state.wheelSetup ||
        state.selectionRulesVersion !== 2 ||
        state.blankCanvasVersion !== 1) &&
      !initial.paused
    ) {
      setState(seedRecommendations(state));
      setDirty(true);
    }
  }, [state, initial.paused]);
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    const themeColours: Record<State['theme'], string> = {
      'Slate Studio': '#c4cecb',
      'Midnight Graphite': '#101416',
      'Pearl Studio': '#eef0ef',
      'Electric Touring': '#0e1920',
    };
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', themeColours[state.theme] || '#101416');
    }
    if (!dirty || savesPaused) return;
    try {
      saveState(localStorage, state);
      setSaveError('');
    } catch {
      setSaveError(
        'Storage is full or unavailable. Your latest changes are only in memory. Export a JSON backup now.',
      );
    }
  }, [state, dirty, savesPaused]);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 6500);
    return () => clearTimeout(t);
  }, [message]);
  const update = useCallback((fn: (s: State) => State) => {
    setState((s) => {
      try {
        const next = fn(s);
        return next;
      } catch (e) {
        queueMicrotask(() =>
          setMessage(e instanceof Error ? e.message : 'Action failed'),
        );
        return s;
      }
    });
    setDirty(true);
  }, []);
  return (
    <Store.Provider
      value={{ state, update, notice: setMessage, savesPaused, resumeSaves }}
    >
      {children}
      {savesPaused && (
        <div className="persistent-warning recovery-warning" role="alert">
          <p>
            Your saved garage could not be read, so automatic saving is paused
            and the original data is kept untouched. Download it for safekeeping,
            then restore a backup in Settings or start fresh.
          </p>
          <div>
            <button
              type="button"
              onClick={() => {
                const raw = readRecoveryPayload();
                if (raw !== null)
                  download(
                    'vesper-unreadable-garage.json',
                    raw,
                    'application/json',
                  );
                else setMessage('The browser could not provide any saved data to download.');
              }}
            >
              Download unreadable data
            </button>
            <button
              type="button"
              onClick={() => {
                setState(seedRecommendations(initialState()));
                resumeSaves();
                setMessage('Started a fresh garage.');
              }}
            >
              Start fresh
            </button>
          </div>
        </div>
      )}
      {saveError && (
        <div className="persistent-warning" role="alert">
          {saveError}
        </div>
      )}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </Store.Provider>
  );
}
export function useGarage() {
  const store = useContext(Store);
  if (!store) throw new Error('Garage provider missing');
  return store;
}

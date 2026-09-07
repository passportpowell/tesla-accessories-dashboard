import { seedRecommendations } from './recommendations';
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { initialState, loadState, saveState, type State } from './model';
type Context = {
  state: State;
  update: (fn: (s: State) => State) => void;
  notice: (message: string) => void;
};
const Store = createContext<Context | null>(null);
export function Provider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => {
    try {
      return { state: seedRecommendations(loadState(localStorage)), error: '' };
    } catch {
      return {
        state: initialState(),
        error:
          'Stored data could not be read. It has been preserved; export or restore a valid backup before saving new decisions.',
      };
    }
  });
  const [state, setState] = useState(initial.state);
  const [message, setMessage] = useState(initial.error);
  const [dirty, setDirty] = useState(!initial.error);
  const [saveError, setSaveError] = useState('');
  useEffect(() => {
    if (
      (!state.recommendationsSeed ||
        !state.wheelSetup ||
        state.selectionRulesVersion !== 2 ||
        state.blankCanvasVersion !== 1) &&
      !initial.error
    ) {
      setState(seedRecommendations(state));
      setDirty(true);
    }
  }, [state, initial.error]);
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    if (!dirty) return;
    try {
      saveState(localStorage, state);
      setSaveError('');
    } catch {
      setSaveError(
        'Storage is full or unavailable. Your latest changes are only in memory. Export a JSON backup now.',
      );
    }
  }, [state, dirty]);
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
    <Store.Provider value={{ state, update, notice: setMessage }}>
      {children}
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

import { initialState, migrateBackup, STORAGE_KEY, type State } from './model';

export const RECOVERY_KEY = STORAGE_KEY + '.recovery';

const browserStorage = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem: (key: string, value: string) => localStorage.setItem(key, value),
};

export type StoredGarage = {
  state: State;
  /** True when the stored garage could not be read; automatic saves must wait for an explicit restore or reset. */
  savesPaused: boolean;
  notes: string[];
};

/**
 * Loads the saved garage. An unreadable payload is copied to RECOVERY_KEY
 * (never overwriting an earlier copy) and left in place.
 */
export function readStoredGarage(
  storage: Pick<Storage, 'getItem' | 'setItem'> = browserStorage,
): StoredGarage {
  let saved = null;
  try {
    saved = storage.getItem(STORAGE_KEY);
    if (saved === null)
      return { state: initialState(), savesPaused: false, notes: [] };
    const { state, notes } = migrateBackup(saved);
    if (!state.appearanceVersion) {
      state.appearanceVersion = 1;
      if (state.theme === 'Midnight Graphite' || state.theme === 'Pearl Studio')
        state.theme = 'Slate Studio';
    }
    return { state, savesPaused: false, notes };
  } catch {
    try {
      if (saved !== null && storage.getItem(RECOVERY_KEY) === null)
        storage.setItem(RECOVERY_KEY, saved);
    } catch {
      /* The original payload is still under STORAGE_KEY while saves are paused. */
    }
    return { state: initialState(), savesPaused: true, notes: [] };
  }
}

export function readRecoveryPayload(
  storage: Pick<Storage, 'getItem'> = browserStorage,
) {
  try {
    return storage.getItem(STORAGE_KEY) ?? storage.getItem(RECOVERY_KEY);
  } catch {
    return null;
  }
}

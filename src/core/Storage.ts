import type { SaveData } from './types';
const key = 'four-years.codex.v1';
export class Storage {
  data: SaveData = {
    unlockedEndings: [],
    discoveredOpportunities: [],
    awakenedEver: false,
    muted: false,
  };
  constructor() {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      if (v) {
        this.data.muted = !!v.muted;
        this.data.awakenedEver = !!v.awakenedEver;
        this.data.unlockedEndings = [
          ...new Set<string>(
            (Array.isArray(v.unlockedEndings) ? v.unlockedEndings : []).filter((s: string) =>
              /^E(0[1-9]|1[012])$/.test(s),
            ),
          ),
        ] as SaveData['unlockedEndings'];
        this.data.discoveredOpportunities = [
          ...new Set<string>(
            (Array.isArray(v.discoveredOpportunities) ? v.discoveredOpportunities : []).filter(
              (s: string) => /^OPP_(0[1-9]|1[012])$/.test(s),
            ),
          ),
        ] as SaveData['discoveredOpportunities'];
      }
    } catch {
      /* A fresh album is available if storage is unavailable. */
    }
  }
  save() {
    try {
      localStorage.setItem(key, JSON.stringify(this.data));
    } catch {
      /* The current session remains playable. */
    }
  }
}

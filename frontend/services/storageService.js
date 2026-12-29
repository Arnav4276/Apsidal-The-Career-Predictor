/**
 * Clean storage repository wrapper around browser localStorage.
 * Exposes async-friendly methods so persistence can be swapped cleanly
 * to a hosted database (PostgreSQL / Supabase / Cloud SQL) later without UI edits.
 */

export const STORAGE_KEYS = {
  currency: 'apsidal_currency_v1',
  savedOrbits: 'apsidal_saved_orbits_v1',
  wizardDraft: 'apsidal_wizard_draft_v1',
};

function getSafeStorage(storageOverride = null) {
  if (storageOverride) return storageOverride;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function createStorageRepository(storageOverride = null) {
  const getStore = () => getSafeStorage(storageOverride);

  return {
    getCurrencySync() {
      try {
        const val = getStore()?.getItem(STORAGE_KEYS.currency);
        return val === 'USD' || val === 'INR' ? val : 'INR';
      } catch {
        return 'INR';
      }
    },

    async loadCurrency() {
      return this.getCurrencySync();
    },

    async saveCurrency(currency) {
      if (currency !== 'INR' && currency !== 'USD') return false;
      try {
        getStore()?.setItem(STORAGE_KEYS.currency, currency);
        return true;
      } catch {
        return false;
      }
    },

    getWizardDraftSync(sanitizeFn, fallbackFn) {
      try {
        const raw = getStore()?.getItem(STORAGE_KEYS.wizardDraft);
        if (!raw) return fallbackFn();
        const parsed = JSON.parse(raw);
        return typeof sanitizeFn === 'function' ? sanitizeFn(parsed) : parsed;
      } catch {
        return fallbackFn();
      }
    },

    async loadWizardDraft(sanitizeFn, fallbackFn) {
      return this.getWizardDraftSync(sanitizeFn, fallbackFn);
    },

    async saveWizardDraft(draft) {
      try {
        getStore()?.setItem(STORAGE_KEYS.wizardDraft, JSON.stringify(draft));
        return true;
      } catch {
        return false;
      }
    },

    async clearWizardDraft() {
      try {
        getStore()?.removeItem(STORAGE_KEYS.wizardDraft);
        return true;
      } catch {
        return false;
      }
    },

    getSavedOrbitsSync() {
      try {
        const raw = getStore()?.getItem(STORAGE_KEYS.savedOrbits);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    },

    async loadSavedOrbits() {
      return this.getSavedOrbitsSync();
    },

    async saveOrbitsList(orbits) {
      try {
        getStore()?.setItem(STORAGE_KEYS.savedOrbits, JSON.stringify(orbits));
        return true;
      } catch {
        return false;
      }
    },

    async saveOrbitSnapshot(snapshot, maxCount = 20) {
      const current = this.getSavedOrbitsSync();
      const next = [snapshot, ...current].slice(0, maxCount);
      await this.saveOrbitsList(next);
      return next;
    },

    async deleteOrbitSnapshot(id) {
      const current = this.getSavedOrbitsSync();
      const next = current.filter((item) => item.id !== id);
      await this.saveOrbitsList(next);
      return next;
    },
  };
}

export const storageService = createStorageRepository();

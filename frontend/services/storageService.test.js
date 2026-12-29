import test from 'node:test';
import assert from 'node:assert/strict';
import { createStorageRepository } from './storageService.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
  };
}

test('storageService repository manages currency, wizard draft, and saved orbits cleanly', async () => {
  const repo = createStorageRepository(createMemoryStorage());

  assert.equal(await repo.loadCurrency(), 'INR');
  await repo.saveCurrency('USD');
  assert.equal(await repo.loadCurrency(), 'USD');

  const draft = await repo.loadWizardDraft(
    (d) => ({ ...d, stage: d.stage || 'Undergraduate' }),
    () => ({ stage: 'Undergraduate', skillProficiencies: {} })
  );
  assert.equal(draft.stage, 'Undergraduate');

  await repo.saveWizardDraft({ stage: 'Fresh Graduate', skillProficiencies: { Python: 'Advanced' } });
  const loadedDraft = await repo.loadWizardDraft(
    (d) => d,
    () => ({ stage: 'Undergraduate' })
  );
  assert.equal(loadedDraft.stage, 'Fresh Graduate');

  const list1 = await repo.saveOrbitSnapshot({ id: 'orb-1', skills: ['Python'], savedAt: 100 });
  assert.equal(list1.length, 1);

  const list2 = await repo.deleteOrbitSnapshot('orb-1');
  assert.equal(list2.length, 0);
});

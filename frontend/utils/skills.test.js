import test from 'node:test';
import assert from 'node:assert/strict';
import { filterSkills, mergeAndSortSkills, computeOrbitalEccentricity } from './skills.js';

test('filterSkills performs case-insensitive substring matching', () => {
  const skills = ['Python', 'PyTorch', 'SQL', 'Machine Learning'];
  assert.deepEqual(filterSkills(skills, 'py'), ['Python', 'PyTorch']);
  assert.deepEqual(filterSkills(skills, '  '), skills);
});

test('mergeAndSortSkills deduplicates case-insensitively and sorts alphabetically', () => {
  const merged = mergeAndSortSkills(['SQL', 'Python'], ['python', 'AWS', '']);
  assert.deepEqual(merged, ['AWS', 'Python', 'SQL']);
});

test('computeOrbitalEccentricity computes deterministic telemetry values', () => {
  const idle = computeOrbitalEccentricity(0, 0);
  assert.equal(idle.deltaV, 'Standby');

  const active = computeOrbitalEccentricity(4, 72.5);
  assert.equal(active.periapsisSpeed, '6.2');
  assert.equal(active.apoapsisAlignment, '72.5');
  assert.equal(active.deltaV, '+27.5% gap');
});

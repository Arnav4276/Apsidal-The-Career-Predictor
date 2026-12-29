import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREERS } from '../data/careers.js';
import { formatSalaryRange, filterCareers, evaluateBenchmarkFit } from './atlasFilter.js';

test('CAREERS dataset includes at least 20 modern careers across 10 domains', () => {
  assert.ok(CAREERS.length >= 20 && CAREERS.length <= 24);
  const domains = new Set(CAREERS.map((c) => c.domain));
  assert.equal(domains.size, 10);
});

test('formatSalaryRange switches cleanly between INR and USD', () => {
  const ml = CAREERS.find((c) => c.id === 'ml-engineer');
  assert.ok(ml);
  assert.equal(formatSalaryRange(ml, 'INR', 'entry'), '₹10L – ₹16L');
  assert.equal(formatSalaryRange(ml, 'USD', 'entry'), '$115k – $150k');
  assert.equal(formatSalaryRange(ml, 'INR', 'entryToMid'), '₹10L – ₹36L');
});

test('filterCareers supports search, domain filter, and quick filters together', () => {
  const lowCodingRemote = filterCareers(CAREERS, {
    quickFilters: ['lowCoding', 'remoteFriendly'],
  });
  assert.ok(lowCodingRemote.length >= 4);
  assert.ok(lowCodingRemote.every((c) => c.lowCoding && c.remoteFriendly));

  const aiOnly = filterCareers(CAREERS, {
    domain: 'AI/ML & Data',
    query: 'dbt',
  });
  assert.equal(aiOnly.length, 1);
  assert.equal(aiOnly[0].id, 'analytics-engineer');
});

test('evaluateBenchmarkFit computes matched core, missing core, and bonus overlap', () => {
  const ml = CAREERS.find((c) => c.id === 'ml-engineer');
  const result = evaluateBenchmarkFit(ml, ['Python', 'PyTorch', 'Kubernetes']);
  assert.ok(result);
  assert.deepEqual(result.matchedCore, ['Python', 'PyTorch']);
  assert.ok(result.missingCore.includes('SQL'));
  assert.deepEqual(result.matchedBonus, ['Kubernetes']);
  assert.ok(result.readinessPct > 25);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTrustedQuasarUrl,
  buildQuasarContextSnippet,
  renderQuasarPopup,
} from './QuasarDrawer.js';
import { parseQuasarSseBlock } from '../services/quasarService.js';

test('getTrustedQuasarUrl permits only the exact HTTPS Quasar AI origin', () => {
  assert.equal(
    getTrustedQuasarUrl('https://quasar-theaichatbot.vercel.app/'),
    'https://quasar-theaichatbot.vercel.app/'
  );
  assert.equal(getTrustedQuasarUrl('javascript:alert(1)'), '');
  assert.equal(getTrustedQuasarUrl('http://quasar-theaichatbot.vercel.app/'), '');
  assert.equal(getTrustedQuasarUrl('https://evil.example.com/'), '');
});

test('buildQuasarContextSnippet summarizes active report concisely', () => {
  const snippet = buildQuasarContextSnippet(
    {
      recommendedOrbit: {
        jobTitle: 'Data Scientist',
        overallScore: 81,
        comfortFit: 84,
        hiringProbability: 76,
        missingSkills: ['Deep Learning', 'MLOps'],
      },
    },
    {
      stage: 'Undergraduate',
      skillProficiencies: { Python: 'Advanced', SQL: 'Intermediate' },
    },
    'INR'
  );

  assert.match(snippet, /Data Scientist/);
  assert.match(snippet, /Python \(Advanced\)/);
  assert.match(snippet, /Deep Learning/);
});

test('renderQuasarPopup renders compact Q&A dialog and Live Quasar new-tab link', () => {
  const html = renderQuasarPopup({
    quasarUrl: 'https://quasar-theaichatbot.vercel.app/',
    hasContext: true,
    includeContext: true,
    messages: [],
  });

  assert.match(html, /id="quasar-popup-form"/);
  assert.match(html, /id="quasar-reset-btn"/);
  assert.match(html, /Live Quasar/);
  assert.match(html, /href="https:\/\/quasar-theaichatbot\.vercel\.app\/"/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.doesNotMatch(html, /<iframe/i);
});

test('parseQuasarSseBlock extracts Quasar delta and step events accurately', () => {
  const delta = parseQuasarSseBlock('event: delta\ndata: {"text":"Hello world"}');
  assert.deepEqual(delta, { event: 'delta', data: { text: 'Hello world' } });
});

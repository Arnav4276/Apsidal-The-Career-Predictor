import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getQuadrantLabel,
  formatTimeToReady,
  matchCareerMetadata,
  enrichPredictionRow,
  buildApsidalReport,
  simulateWhatIfOrbit,
} from './reportModel.js';
import { sanitizeWizardDraft } from './wizardModel.js';

test('getQuadrantLabel classifies all four dual-axis quadrants accurately', () => {
  assert.equal(getQuadrantLabel(75, 80), 'Peak Orbit');
  assert.equal(getQuadrantLabel(72, 50), 'Safe Launchpad');
  assert.equal(getQuadrantLabel(45, 78), 'Stretch Aspiration');
  assert.equal(getQuadrantLabel(40, 48), 'High Friction');
});

test('formatTimeToReady formats weeks and months cleanly', () => {
  assert.equal(formatTimeToReady(0), 'Ready now');
  assert.equal(formatTimeToReady(4), '4 wks');
  assert.equal(formatTimeToReady(13), '3 mos');
});

test('matchCareerMetadata resolves curated Atlas roles and synthesizes dataset roles cleanly', () => {
  const curated = matchCareerMetadata('ML Engineer');
  assert.equal(curated.title, 'ML Engineer');
  assert.equal(curated.domain, 'AI/ML & Data');
  assert.ok(curated.salaryINR.entry[0] > 0);

  const synthetic = matchCareerMetadata('GIS Geospatial Analyst');
  assert.equal(synthetic.title, 'GIS Geospatial Analyst');
  assert.ok(synthetic.salaryUSD.mid[1] > synthetic.salaryUSD.entry[0]);
});

test('buildApsidalReport computes verdict callouts, 6-axis radar, and roadmap scaled to weeklyHours', () => {
  const draftSlow = sanitizeWizardDraft({
    skillProficiencies: { Python: 'Advanced', SQL: 'Intermediate' },
    proofOfWork: ['Built real projects', 'Completed internship(s)'],
    interestDomains: ['AI/ML & Data'],
    weeklyHours: 6,
  });

  const draftFast = sanitizeWizardDraft({
    ...draftSlow,
    weeklyHours: 36,
  });

  const rawRows = [
    {
      job_title: 'ML Engineer',
      match_percentage: 74.5,
      cosine_fit: 74.5,
      comfort_fit: 72,
      hiring_probability: 81,
      required_skills: 'Python, SQL, PyTorch, Docker, MLOps',
      matched_skills: ['Python', 'SQL'],
      missing_skills: ['PyTorch', 'Docker', 'MLOps'],
      friction_notes: [],
    },
    {
      job_title: 'Analytics Engineer',
      match_percentage: 68.2,
      cosine_fit: 68.2,
      comfort_fit: 88,
      hiring_probability: 70,
      required_skills: 'SQL, Python, dbt, Warehousing',
      matched_skills: ['SQL', 'Python'],
      missing_skills: ['dbt', 'Warehousing'],
      friction_notes: [],
    },
  ];

  const reportSlow = buildApsidalReport(rawRows, draftSlow, {
    currency: 'INR',
    engineLabel: 'Offline Scoring Engine',
  });
  const reportFast = buildApsidalReport(rawRows, draftFast, {
    currency: 'INR',
    engineLabel: 'Offline Scoring Engine',
  });

  assert.equal(reportSlow.highestComfortMatch.jobTitle, 'Analytics Engineer');
  assert.equal(reportSlow.highestHiringMatch.jobTitle, 'ML Engineer');
  assert.ok(reportSlow.divergenceNote.includes('Analytics Engineer'));
  assert.equal(reportSlow.topFive.length, 2);

  const mlSlow = reportSlow.roles.find((r) => r.jobTitle === 'ML Engineer');
  const mlFast = reportFast.roles.find((r) => r.jobTitle === 'ML Engineer');
  assert.ok(mlSlow.timeToReadyWeeks > mlFast.timeToReadyWeeks);
  assert.equal(mlSlow.radarMetrics.axes.length, 6);
  assert.equal(mlSlow.roadmap.stages.length, 4);
  assert.equal(mlSlow.roadmap.projectIdeas.length, 3);
});

test('simulateWhatIfOrbit boosts Hiring Probability and reduces Time-to-Ready when missing skills and proof are added', () => {
  const draft = sanitizeWizardDraft({
    skillProficiencies: { Python: 'Intermediate' },
    weeklyHours: 10,
  });

  const baseRole = enrichPredictionRow(
    {
      job_title: 'ML Engineer',
      match_percentage: 55,
      comfort_fit: 76,
      hiring_probability: 48,
      required_skills: 'Python, PyTorch, Docker, MLOps',
      matched_skills: ['Python'],
      missing_skills: ['PyTorch', 'Docker', 'MLOps'],
    },
    draft,
    'INR'
  );

  const sim = simulateWhatIfOrbit(baseRole, {
    learnedMissingSkills: ['PyTorch', 'Docker'],
    addInternshipOrProject: true,
    weeklyHours: 28,
    relocationOpenness: 'Open Globally',
  });

  assert.ok(sim.hiringProbability > baseRole.hiringProbability);
  assert.ok(sim.overallScore > baseRole.overallScore);
  assert.ok(sim.timeToReadyWeeks < baseRole.timeToReadyWeeks);
  assert.deepEqual(sim.remainingMissingSkills, ['MLOps']);
});

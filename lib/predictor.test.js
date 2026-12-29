import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseSkillsCsv,
  extractUniqueSkills,
  tokenize,
  predictTopCareers,
} from './predictor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test('parseSkillsCsv parses quoted rows accurately', () => {
  const sample = `Job_Role,Required_Skills
Data Scientist,"Python, SQL, Machine Learning"
"AI, ML Lead","PyTorch, Transformers"
`;
  const rows = parseSkillsCsv(sample);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].Job_Role, 'Data Scientist');
  assert.equal(rows[0].Required_Skills, 'Python, SQL, Machine Learning');
  assert.equal(rows[1].Job_Role, 'AI, ML Lead');
});

test('tokenize matches scikit-learn default word tokens of length >= 2', () => {
  assert.deepEqual(tokenize('C, C++, Python & Node.js'), ['python', 'node', 'js']);
});

test('predictTopCareers validates empty skills array', () => {
  const result = predictTopCareers([{ Job_Role: 'Data Scientist', Required_Skills: 'Python, SQL' }], []);
  assert.equal(result.status, 'error');
});

test('predictTopCareers ranks Data Scientist first for Python + SQL + Machine Learning on real dataset', () => {
  const csvPath = path.join(__dirname, '..', 'dataset', 'raw_skills.csv');
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const jobs = parseSkillsCsv(csvContent);
  assert.ok(jobs.length >= 100);

  const uniqueSkills = extractUniqueSkills(jobs);
  assert.ok(uniqueSkills.includes('Python'));
  assert.ok(uniqueSkills.includes('SQL'));

  const result = predictTopCareers(jobs, ['Python', 'SQL', 'Machine Learning']);
  assert.equal(result.status, 'success');
  assert.equal(result.data.length, 3);
  assert.equal(result.data[0].job_title, 'Data Scientist');
  assert.ok(result.data[0].match_percentage > 60);
  assert.deepEqual(result.data[0].matched_skills, ['Python', 'SQL', 'Machine Learning']);
  assert.ok(result.data[0].missing_skills.includes('Statistics'));
});

test('predictTopCareers computes dual-axis scores and friction notes when wizardProfile is provided', () => {
  const csvPath = path.join(__dirname, '..', 'dataset', 'raw_skills.csv');
  const jobs = parseSkillsCsv(fs.readFileSync(csvPath, 'utf-8'));

  const result = predictTopCareers(jobs, ['Python', 'SQL', 'Machine Learning'], 3, {
    skillProficiencies: {
      Python: 'Advanced',
      SQL: 'Intermediate',
      'Machine Learning': 'Beginner',
    },
    wizardProfile: {
      experienceLevel: '1–3 yrs',
      proofOfWork: ['Built real projects', 'Completed internship(s)'],
      weeklyHours: 16,
      workStyle: { systemsPeople: 3, creativeAnalytical: 8 },
      dealbreakers: ['Heavy advanced math'],
    },
  });

  assert.equal(result.status, 'success');
  const top = result.data[0];
  assert.equal(typeof top.comfort_fit, 'number');
  assert.equal(typeof top.hiring_probability, 'number');
  assert.ok(top.hiring_probability >= 40 && top.hiring_probability <= 96);
  assert.ok(typeof top.readiness_gap === 'string' && top.readiness_gap.length > 0);
  assert.ok(Array.isArray(top.friction_notes) && top.friction_notes.length >= 1);
});

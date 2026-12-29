import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WIZARD_STEPS,
  SAMPLE_WIZARD_PROFILES,
  categorizeSkill,
  nextProficiency,
  sanitizeWizardDraft,
  validateWizardLaunch,
  describeSliderValue,
  BIPOLAR_SLIDERS,
} from './wizardModel.js';

test('WIZARD_STEPS defines 5 sequential stages and 3 sample profiles', () => {
  assert.equal(WIZARD_STEPS.length, 5);
  assert.equal(SAMPLE_WIZARD_PROFILES.length, 3);
});

test('nextProficiency cycles cleanly Beginner -> Intermediate -> Advanced -> Beginner', () => {
  assert.equal(nextProficiency('Beginner'), 'Intermediate');
  assert.equal(nextProficiency('Intermediate'), 'Advanced');
  assert.equal(nextProficiency('Advanced'), 'Beginner');
  assert.equal(nextProficiency('Unknown'), 'Beginner');
});

test('categorizeSkill assigns accurate domain categories', () => {
  assert.equal(categorizeSkill('PyTorch'), 'Data/AI');
  assert.equal(categorizeSkill('Figma'), 'Design/Creative');
  assert.equal(categorizeSkill('Roadmapping'), 'Business/Product');
  assert.equal(categorizeSkill('Embedded Linux'), 'Engineering');
  assert.equal(categorizeSkill('API Docs'), 'Communication/Tools');
  assert.equal(categorizeSkill('Docker'), 'Technical');
});

test('sanitizeWizardDraft clamps out-of-range inputs and caps interest domains at 4', () => {
  const sanitized = sanitizeWizardDraft({
    currentStep: 99,
    interestDomains: [
      'AI/ML & Data',
      'Software & Cloud',
      'Cybersecurity',
      'FinTech & Quant',
      'Climate/CleanTech',
    ],
    weeklyHours: 90,
    workStyle: { focusCollab: 14 },
    skillProficiencies: { Python: 'Advanced', BadSkill: 'InvalidLevel' },
  });

  assert.equal(sanitized.currentStep, 1);
  assert.equal(sanitized.interestDomains.length, 4);
  assert.equal(sanitized.weeklyHours, 45);
  assert.equal(sanitized.workStyle.focusCollab, 10);
  assert.deepEqual(sanitized.skillProficiencies, { Python: 'Advanced' });
});

test('validateWizardLaunch blocks prediction when 0 skills are selected and allows >= 1 skill', () => {
  const emptyCheck = validateWizardLaunch(sanitizeWizardDraft({ skillProficiencies: {} }));
  assert.equal(emptyCheck.canLaunch, false);
  assert.ok(emptyCheck.warnings.length >= 1);

  const readyCheck = validateWizardLaunch(sanitizeWizardDraft({ skillProficiencies: { SQL: 'Intermediate' } }));
  assert.equal(readyCheck.canLaunch, true);
  assert.equal(readyCheck.skillCount, 1);
});

test('describeSliderValue reflects low, mid, and high bands cleanly', () => {
  const slider = BIPOLAR_SLIDERS[0];
  assert.equal(describeSliderValue(slider, 2), slider.lowText);
  assert.equal(describeSliderValue(slider, 5), slider.midText);
  assert.equal(describeSliderValue(slider, 9), slider.highText);
});

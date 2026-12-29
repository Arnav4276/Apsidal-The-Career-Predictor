import { CAREERS } from '../data/careers.js';
import {
  WIZARD_STEPS,
  STAGE_OPTIONS,
  BACKGROUND_FIELDS,
  EXPERIENCE_LEVELS,
  ACADEMIC_STRENGTH_OPTIONS,
  MARKET_TIER_OPTIONS,
  SKILL_CATEGORIES,
  PROOF_OF_WORK_OPTIONS,
  PROJECT_COUNT_OPTIONS,
  INTEREST_DOMAIN_OPTIONS,
  BIPOLAR_SLIDERS,
  ENVIRONMENT_PREFERENCES,
  RELOCATION_OPTIONS,
  TIMELINE_OPTIONS,
  DEALBREAKER_OPTIONS,
  SAMPLE_WIZARD_PROFILES,
  categorizeSkill,
  describeSliderValue,
  validateWizardLaunch,
} from '../utils/wizardModel.js';
import { filterSkills } from '../utils/skills.js';

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function proficiencyClass(level) {
  if (level === 'Advanced') return 'prof-advanced';
  if (level === 'Intermediate') return 'prof-intermediate';
  return 'prof-beginner';
}

function proficiencyShort(level) {
  if (level === 'Advanced') return 'ADV';
  if (level === 'Intermediate') return 'INT';
  return 'BEG';
}

export function renderWizardSkillsMatrix({ allSkills, skillProficiencies, skillSearch = '', skillCategory = 'All' }) {
  const searched = filterSkills(allSkills, skillSearch);
  const filtered =
    skillCategory === 'All'
      ? searched
      : searched.filter((s) => categorizeSkill(s) === skillCategory);

  if (filtered.length === 0) {
    return `<p class="grid-empty">No skills matched "${escapeHtml(skillSearch)}" in ${escapeHtml(skillCategory)}. Add it below as a custom skill.</p>`;
  }

  return filtered
    .map((skill) => {
      const level = skillProficiencies[skill];
      const isSelected = Boolean(level);
      const profCls = isSelected ? proficiencyClass(level) : '';
      return `
        <button
          type="button"
          class="skill-btn ${isSelected ? `is-selected ${profCls}` : ''}"
          data-wizard-skill="${escapeHtml(skill)}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
          title="${isSelected ? `${escapeHtml(skill)} (${escapeHtml(level)}) — click to cycle level` : `Add ${escapeHtml(skill)}`}"
        >
          <span>${escapeHtml(skill)}</span>
          ${isSelected ? `<span class="skill-prof-tag">${proficiencyShort(level)}</span>` : ''}
        </button>
      `;
    })
    .join('');
}

export function renderWizardSelectedTray(skillProficiencies = {}) {
  const entries = Object.entries(skillProficiencies);
  if (entries.length === 0) {
    return '<span class="selected-empty">No skills added yet. Click chips below to add and cycle Beginner → Intermediate → Advanced.</span>';
  }

  return entries
    .map(([skill, level]) => {
      const profCls = proficiencyClass(level);
      return `
        <div class="wizard-selected-chip ${profCls}">
          <button
            type="button"
            class="wizard-chip-cycle"
            data-cycle-skill="${escapeHtml(skill)}"
            title="Click to cycle proficiency (${escapeHtml(level)})"
          >
            <span class="wizard-chip-name">${escapeHtml(skill)}</span>
            <span class="wizard-chip-level">${escapeHtml(level)}</span>
          </button>
          <button
            type="button"
            class="wizard-chip-remove"
            data-remove-skill="${escapeHtml(skill)}"
            aria-label="Remove ${escapeHtml(skill)}"
          >&times;</button>
        </div>
      `;
    })
    .join('');
}

function renderStep1(draft, currency) {
  return `
    <div class="wizard-step-pane" data-step-pane="1">
      <div class="wizard-step-intro">
        <p class="wizard-step-kicker">Step 01 · Foundation &amp; Market Context</p>
        <h3 class="wizard-step-title">Where are you launching from right now?</h3>
      </div>

      <div class="wizard-field-group">
        <span class="wizard-label">Current Career Stage</span>
        <div class="segmented-grid segmented-grid--3" role="group" aria-label="Current Career Stage">
          ${STAGE_OPTIONS.map((opt) => `
            <button
              type="button"
              class="seg-card ${draft.stage === opt ? 'is-active' : ''}"
              data-draft-set="stage"
              data-draft-val="${escapeHtml(opt)}"
              aria-pressed="${draft.stage === opt ? 'true' : 'false'}"
            >${escapeHtml(opt)}</button>
          `).join('')}
        </div>
      </div>

      <div class="wizard-two-col">
        <div class="wizard-field-group">
          <label for="wizard-bg-select" class="wizard-label">Field of Study / Background</label>
          <select id="wizard-bg-select" class="wizard-select">
            ${BACKGROUND_FIELDS.map((bg) => `
              <option value="${escapeHtml(bg)}" ${draft.backgroundField === bg ? 'selected' : ''}>${escapeHtml(bg)}</option>
            `).join('')}
          </select>
        </div>

        <div class="wizard-field-group">
          <label for="wizard-custom-bg-input" class="wizard-label">Specialization / Note (Optional)</label>
          <input
            type="text"
            id="wizard-custom-bg-input"
            class="wizard-text-input"
            value="${escapeHtml(draft.customBackground)}"
            placeholder="e.g., B.Tech ECE, 3 yrs SaaS support..."
            maxlength="120"
          >
        </div>
      </div>

      <div class="wizard-field-group">
        <span class="wizard-label">Relevant Experience Level</span>
        <div class="segmented-row" role="group" aria-label="Experience level">
          ${EXPERIENCE_LEVELS.map((exp) => `
            <button
              type="button"
              class="seg-btn ${draft.experienceLevel === exp ? 'is-active' : ''}"
              data-draft-set="experienceLevel"
              data-draft-val="${escapeHtml(exp)}"
              aria-pressed="${draft.experienceLevel === exp ? 'true' : 'false'}"
            >${escapeHtml(exp)}</button>
          `).join('')}
        </div>
      </div>

      <div class="wizard-field-group">
        <span class="wizard-label">Learning Style / Academic Strength (Optional)</span>
        <div class="segmented-grid segmented-grid--2" role="group" aria-label="Learning strength">
          ${ACADEMIC_STRENGTH_OPTIONS.map((ac) => `
            <button
              type="button"
              class="seg-btn ${draft.academicStrength === ac ? 'is-active' : ''}"
              data-draft-set="academicStrength"
              data-draft-val="${escapeHtml(ac)}"
              aria-pressed="${draft.academicStrength === ac ? 'true' : 'false'}"
            >${escapeHtml(ac)}</button>
          `).join('')}
        </div>
      </div>

      <div class="wizard-two-col">
        <div class="wizard-field-group">
          <span class="wizard-label">Target Job Market / Location Tier</span>
          <div class="segmented-grid segmented-grid--2" role="group" aria-label="Target job market">
            ${MARKET_TIER_OPTIONS.map((tier) => `
              <button
                type="button"
                class="seg-btn ${draft.marketTier === tier ? 'is-active' : ''}"
                data-draft-set="marketTier"
                data-draft-val="${escapeHtml(tier)}"
                aria-pressed="${draft.marketTier === tier ? 'true' : 'false'}"
              >${escapeHtml(tier)}</button>
            `).join('')}
          </div>
        </div>

        <div class="wizard-field-group">
          <span class="wizard-label">Salary &amp; Benchmark Currency</span>
          <div class="currency-switch currency-switch--lg" role="group" aria-label="Wizard currency preference">
            <button
              type="button"
              class="currency-btn ${currency === 'INR' ? 'is-active' : ''}"
              data-currency-set="INR"
              aria-pressed="${currency === 'INR' ? 'true' : 'false'}"
            >INR (₹ LPA)</button>
            <button
              type="button"
              class="currency-btn ${currency === 'USD' ? 'is-active' : ''}"
              data-currency-set="USD"
              aria-pressed="${currency === 'USD' ? 'true' : 'false'}"
            >USD ($k)</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderStep2(draft, { allSkills, skillSearch, skillCategory }) {
  const selectedCount = Object.keys(draft.skillProficiencies || {}).length;
  const proofSet = new Set(draft.proofOfWork || []);

  return `
    <div class="wizard-step-pane" data-step-pane="2">
      <div class="wizard-step-intro">
        <p class="wizard-step-kicker">Step 02 · Skills &amp; Real Proof of Work</p>
        <h3 class="wizard-step-title">Select your stack and verify real-world proof.</h3>
      </div>

      <div class="wizard-field-group">
        <div class="wizard-label-row">
          <span class="wizard-label">Selected Periapsis Skills (<span id="wizard-selected-count" class="tabular-nums">${selectedCount}</span>)</span>
          <span class="wizard-hint">Click any selected skill to cycle Beginner → Intermediate → Advanced</span>
        </div>
        <div id="wizard-selected-tray" class="wizard-selected-tray">
          ${renderWizardSelectedTray(draft.skillProficiencies)}
        </div>
      </div>

      <div class="wizard-field-group">
        <div class="wizard-category-bar" role="group" aria-label="Filter skills by category">
          ${SKILL_CATEGORIES.map((cat) => `
            <button
              type="button"
              class="atlas-domain-btn ${skillCategory === cat ? 'is-active' : ''}"
              data-wizard-cat="${escapeHtml(cat)}"
              aria-pressed="${skillCategory === cat ? 'true' : 'false'}"
            >${escapeHtml(cat)}</button>
          `).join('')}
        </div>

        <div class="wizard-search-add-row">
          <div class="search-input-wrap wizard-search-flex">
            <label for="wizard-skill-search" class="sr-only">Search technical and creative skills</label>
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              id="wizard-skill-search"
              class="search-input"
              value="${escapeHtml(skillSearch)}"
              placeholder="Search skills (e.g., Python, Figma, SQL, Docker)..."
              autocomplete="off"
            >
          </div>

          <div class="wizard-custom-skill-wrap">
            <label for="wizard-custom-skill-input" class="sr-only">Add custom skill</label>
            <input
              type="text"
              id="wizard-custom-skill-input"
              class="wizard-text-input"
              placeholder="Custom skill..."
              maxlength="48"
            >
            <button type="button" id="wizard-add-custom-skill-btn" class="btn-secondary btn-sm">Add</button>
          </div>
        </div>

        <div id="wizard-skills-matrix" class="skills-grid wizard-skills-grid" role="group" aria-label="Categorized skill chips">
          ${renderWizardSkillsMatrix({
            allSkills,
            skillProficiencies: draft.skillProficiencies,
            skillSearch,
            skillCategory,
          })}
        </div>
      </div>

      <div class="wizard-field-group">
        <span class="wizard-label">Proof of Work Checklist (drives Hiring Probability)</span>
        <div class="segmented-grid segmented-grid--2" role="group" aria-label="Proof of work evidence">
          ${PROOF_OF_WORK_OPTIONS.map((proof) => `
            <button
              type="button"
              class="seg-card seg-card--check ${proofSet.has(proof) ? 'is-active' : ''}"
              data-toggle-proof="${escapeHtml(proof)}"
              aria-pressed="${proofSet.has(proof) ? 'true' : 'false'}"
            >
              <span class="check-box" aria-hidden="true">${proofSet.has(proof) ? '✓' : ''}</span>
              <span>${escapeHtml(proof)}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="wizard-field-group">
        <span class="wizard-label">Shipped Portfolio Projects / Case Studies (Optional)</span>
        <div class="segmented-row" role="group" aria-label="Portfolio project count">
          ${PROJECT_COUNT_OPTIONS.map((cnt) => `
            <button
              type="button"
              class="seg-btn ${draft.projectCount === cnt ? 'is-active' : ''}"
              data-draft-set="projectCount"
              data-draft-val="${escapeHtml(cnt)}"
              aria-pressed="${draft.projectCount === cnt ? 'true' : 'false'}"
            >${escapeHtml(cnt)} projects</button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderStep3(draft) {
  const domainSet = new Set(draft.interestDomains || []);

  return `
    <div class="wizard-step-pane" data-step-pane="3">
      <div class="wizard-step-intro">
        <p class="wizard-step-kicker">Step 03 · Curiosity &amp; Work-Style (Comfort Axis)</p>
        <h3 class="wizard-step-title">Calibrate where you sustain energy over 3–5 years.</h3>
      </div>

      <div class="wizard-field-group">
        <div class="wizard-label-row">
          <span class="wizard-label">Domains of Genuine Interest (up to 4)</span>
          <span class="wizard-hint tabular-nums">${domainSet.size} / 4 selected</span>
        </div>
        <div class="wizard-domains-grid" role="group" aria-label="Interest domains up to 4">
          ${INTEREST_DOMAIN_OPTIONS.map((dom) => {
            const isActive = domainSet.has(dom);
            const atLimit = domainSet.size >= 4 && !isActive;
            return `
              <button
                type="button"
                class="seg-btn ${isActive ? 'is-active' : ''}"
                data-toggle-domain="${escapeHtml(dom)}"
                aria-pressed="${isActive ? 'true' : 'false'}"
                ${atLimit ? 'disabled' : ''}
              >${escapeHtml(dom)}</button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="wizard-field-group">
        <span class="wizard-label">Work-Style Spectrum (5 Bipolar Telemetry Sliders)</span>
        <div class="bipolar-list">
          ${BIPOLAR_SLIDERS.map((slider) => {
            const val = Number(draft.workStyle?.[slider.id]) || 5;
            const desc = describeSliderValue(slider, val);
            return `
              <div class="bipolar-row">
                <div class="bipolar-poles">
                  <label for="slider-${slider.id}" class="bipolar-pole-left">${escapeHtml(slider.leftLabel)}</label>
                  <span id="slider-val-${slider.id}" class="bipolar-val tabular-nums">${val}/10</span>
                  <span class="bipolar-pole-right">${escapeHtml(slider.rightLabel)}</span>
                </div>
                <input
                  type="range"
                  id="slider-${slider.id}"
                  class="wizard-range"
                  min="1"
                  max="10"
                  step="1"
                  value="${val}"
                  data-bipolar-id="${slider.id}"
                >
                <p id="slider-desc-${slider.id}" class="bipolar-desc">${escapeHtml(desc)}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderStep4(draft, currency) {
  const isUSD = currency === 'USD';
  const salVal = isUSD ? draft.minSalaryUSD : draft.minSalaryINR;
  const salMin = isUSD ? 40 : 3;
  const salMax = isUSD ? 240 : 45;
  const salStep = isUSD ? 5 : 1;
  const salText = draft.salaryFlexible
    ? 'Flexible / Learning First'
    : isUSD
      ? `$${salVal}k / yr`
      : `₹${salVal} LPA`;

  return `
    <div class="wizard-step-pane" data-step-pane="4">
      <div class="wizard-step-intro">
        <p class="wizard-step-kicker">Step 04 · Real-World Constraints (Employability Axis)</p>
        <h3 class="wizard-step-title">Ground your orbit in financial, time, and location reality.</h3>
      </div>

      <div class="wizard-field-group">
        <span class="wizard-label">Work Environment &amp; Risk Preference</span>
        <div class="segmented-grid segmented-grid--3" role="group" aria-label="Work environment preference">
          ${ENVIRONMENT_PREFERENCES.map((env) => `
            <button
              type="button"
              class="seg-card ${draft.workEnvironment === env ? 'is-active' : ''}"
              data-draft-set="workEnvironment"
              data-draft-val="${escapeHtml(env)}"
              aria-pressed="${draft.workEnvironment === env ? 'true' : 'false'}"
            >${escapeHtml(env)}</button>
          `).join('')}
        </div>
      </div>

      <div class="wizard-two-col">
        <div class="wizard-field-group">
          <div class="wizard-label-row">
            <label for="wizard-salary-slider" class="wizard-label">Minimum Realistic Starting Salary</label>
            <span id="wizard-salary-readout" class="bipolar-val tabular-nums">${escapeHtml(salText)}</span>
          </div>
          <input
            type="range"
            id="wizard-salary-slider"
            class="wizard-range"
            min="${salMin}"
            max="${salMax}"
            step="${salStep}"
            value="${salVal}"
            ${draft.salaryFlexible ? 'disabled' : ''}
          >
          <div class="wizard-range-footer">
            <span class="wizard-hint tabular-nums">${isUSD ? '$40k' : '₹3L'} – ${isUSD ? '$240k' : '₹45L'}</span>
            <button
              type="button"
              id="wizard-salary-flexible-btn"
              class="seg-btn seg-btn--sm ${draft.salaryFlexible ? 'is-active' : ''}"
              aria-pressed="${draft.salaryFlexible ? 'true' : 'false'}"
            >Flexible / Learning First</button>
          </div>
        </div>

        <div class="wizard-field-group">
          <div class="wizard-label-row">
            <label for="wizard-hours-slider" class="wizard-label">Weekly Hours Available to Upskill</label>
            <span id="wizard-hours-readout" class="bipolar-val tabular-nums">${draft.weeklyHours} hrs/wk</span>
          </div>
          <input
            type="range"
            id="wizard-hours-slider"
            class="wizard-range"
            min="3"
            max="45"
            step="1"
            value="${draft.weeklyHours}"
          >
          <div class="wizard-range-footer">
            <span class="wizard-hint">3 hrs/wk (light)</span>
            <span class="wizard-hint">45 hrs/wk (full-time sprint)</span>
          </div>
        </div>
      </div>

      <div class="wizard-field-group">
        <span class="wizard-label">Relocation &amp; Geography Willingness</span>
        <div class="segmented-grid segmented-grid--2" role="group" aria-label="Relocation willingness">
          ${RELOCATION_OPTIONS.map((rel) => `
            <button
              type="button"
              class="seg-btn ${draft.relocation === rel ? 'is-active' : ''}"
              data-draft-set="relocation"
              data-draft-val="${escapeHtml(rel)}"
              aria-pressed="${draft.relocation === rel ? 'true' : 'false'}"
            >${escapeHtml(rel)}</button>
          `).join('')}
        </div>
      </div>

      <div class="wizard-field-group">
        <span class="wizard-label">Target Timeline to Land the Role</span>
        <div class="segmented-row" role="group" aria-label="Target timeline">
          ${TIMELINE_OPTIONS.map((tl) => `
            <button
              type="button"
              class="seg-btn ${draft.timeline === tl ? 'is-active' : ''}"
              data-draft-set="timeline"
              data-draft-val="${escapeHtml(tl)}"
              aria-pressed="${draft.timeline === tl ? 'true' : 'false'}"
            >${escapeHtml(tl)}</button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderStep5(draft, currency) {
  const dealSet = new Set(draft.dealbreakers || []);
  const check = validateWizardLaunch(draft);
  const selectedCareer = CAREERS.find((c) => c.id === draft.targetRoleId);
  const salaryFloor = draft.salaryFlexible
    ? 'Flexible / Learning First'
    : currency === 'USD'
      ? `$${draft.minSalaryUSD}k+`
      : `₹${draft.minSalaryINR} LPA+`;

  return `
    <div class="wizard-step-pane" data-step-pane="5">
      <div class="wizard-step-intro">
        <p class="wizard-step-kicker">Step 05 · Dealbreakers &amp; Personal Signal</p>
        <h3 class="wizard-step-title">Filter out friction points and launch your orbit calculation.</h3>
      </div>

      <div class="wizard-field-group">
        <span class="wizard-label">Things I Strongly Want to Avoid</span>
        <div class="segmented-grid segmented-grid--2" role="group" aria-label="Career dealbreakers">
          ${DEALBREAKER_OPTIONS.map((db) => `
            <button
              type="button"
              class="seg-card seg-card--warn ${dealSet.has(db) ? 'is-active' : ''}"
              data-toggle-dealbreaker="${escapeHtml(db)}"
              aria-pressed="${dealSet.has(db) ? 'true' : 'false'}"
            >${escapeHtml(db)}</button>
          `).join('')}
        </div>
      </div>

      <div class="wizard-field-group">
        <label for="wizard-personal-signal" class="wizard-label">
          Tell Apsidal about one project, hobby, or problem you genuinely enjoyed — or any real-world constraint we should factor in.
        </label>
        <textarea
          id="wizard-personal-signal"
          class="wizard-textarea"
          rows="3"
          maxlength="400"
          placeholder="Optional: e.g., Loved debugging latency in a student API project, or need fully remote work for family care..."
        >${escapeHtml(draft.personalSignal)}</textarea>
      </div>

      <div class="wizard-field-group">
        <label for="wizard-target-role-select" class="wizard-label">Optional Target Role Benchmark (synced with Career Atlas)</label>
        <select id="wizard-target-role-select" class="wizard-select">
          <option value="">No specific target — rank best overall orbits</option>
          ${CAREERS.map((c) => `
            <option value="${escapeHtml(c.id)}" ${draft.targetRoleId === c.id ? 'selected' : ''}>
              ${escapeHtml(c.title)} (${escapeHtml(c.domain)})
            </option>
          `).join('')}
        </select>
      </div>

      <div class="wizard-summary-box" aria-label="Validation summary">
        <p class="wizard-summary-kicker">Pre-Launch Telemetry Summary</p>
        <dl class="wizard-summary-grid">
          <div>
            <dt>Foundation</dt>
            <dd>${escapeHtml(draft.stage)} · ${escapeHtml(draft.experienceLevel)}</dd>
          </div>
          <div>
            <dt>Skill Stack</dt>
            <dd class="tabular-nums">${check.skillCount} skill${check.skillCount === 1 ? '' : 's'} · ${(draft.proofOfWork || []).length} proof signal(s)</dd>
          </div>
          <div>
            <dt>Constraints</dt>
            <dd>${escapeHtml(salaryFloor)} · ${draft.weeklyHours} hrs/wk · ${escapeHtml(draft.timeline)}</dd>
          </div>
          <div>
            <dt>Target &amp; Dealbreakers</dt>
            <dd>${selectedCareer ? escapeHtml(selectedCareer.title) : 'Open discovery'} · ${dealSet.size} avoided</dd>
          </div>
        </dl>

        ${check.warnings.length > 0 ? `
          <div class="wizard-validation-notes">
            ${check.warnings.map((w) => `<p class="wizard-warning-line">${escapeHtml(w)}</p>`).join('')}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

export function renderPredictorWizard({
  draft,
  currency = 'INR',
  allSkills = [],
  skillSearch = '',
  skillCategory = 'All',
  isLoading = false,
  errorMessage = '',
  confirmReset = false,
}) {
  const step = draft.currentStep || 1;
  const check = validateWizardLaunch(draft);

  let stepBody = '';
  if (step === 1) stepBody = renderStep1(draft, currency);
  else if (step === 2) stepBody = renderStep2(draft, { allSkills, skillSearch, skillCategory });
  else if (step === 3) stepBody = renderStep3(draft);
  else if (step === 4) stepBody = renderStep4(draft, currency);
  else stepBody = renderStep5(draft, currency);

  return `
    <div class="wizard-shell">
      <div class="wizard-topbar">
        <div class="wizard-samples" role="group" aria-label="Load sample profile presets">
          <span class="wizard-samples-label">Load Sample Profile:</span>
          ${SAMPLE_WIZARD_PROFILES.map((sample) => `
            <button
              type="button"
              class="btn-ghost btn-xs"
              data-load-sample="${escapeHtml(sample.id)}"
            >${escapeHtml(sample.label)}</button>
          `).join('')}
        </div>

        <div class="wizard-draft-meta">
          ${confirmReset ? `
            <span class="inline-confirm-note">Clear all inputs?</span>
            <button type="button" id="wizard-reset-confirm-btn" class="btn-danger-sm">Confirm Reset</button>
            <button type="button" id="wizard-reset-cancel-btn" class="btn-ghost btn-xs">Cancel</button>
          ` : `
            <span class="wizard-autosave-note">Draft auto-saved locally</span>
            <button type="button" id="wizard-reset-btn" class="btn-ghost btn-xs">Reset Draft</button>
          `}
        </div>
      </div>

      <nav class="wizard-stepper" aria-label="Assessment progress">
        ${WIZARD_STEPS.map((st) => {
          const isCurrent = st.num === step;
          const isDone = st.num < step;
          return `
            <button
              type="button"
              class="wizard-step-tab ${isCurrent ? 'is-current' : ''} ${isDone ? 'is-done' : ''}"
              data-wizard-step="${st.num}"
              aria-current="${isCurrent ? 'step' : 'false'}"
            >
              <span class="wizard-step-num tabular-nums">0${st.num}</span>
              <span class="wizard-step-name">${escapeHtml(st.label)}</span>
            </button>
          `;
        }).join('')}
      </nav>

      <div class="wizard-body">
        ${stepBody}
      </div>

      ${errorMessage ? `<div class="error-banner" role="alert">${escapeHtml(errorMessage)}</div>` : ''}

      <div class="wizard-footer">
        <button
          type="button"
          id="wizard-prev-btn"
          class="btn-ghost"
          ${step <= 1 ? 'disabled' : ''}
        >← Back</button>

        <div class="wizard-footer-right">
          ${step < 5 ? `
            <button type="button" id="wizard-next-btn" class="btn-primary">
              Continue to Step 0${step + 1} →
            </button>
          ` : `
            <button
              type="button"
              id="predict-btn"
              class="btn-primary"
              ${isLoading || !check.canLaunch ? 'disabled' : ''}
            >${isLoading ? 'Computing Dual-Axis Orbit...' : 'Run Trajectory Prediction'}</button>
          `}
        </div>
      </div>
    </div>
  `;
}

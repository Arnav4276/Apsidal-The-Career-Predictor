import { CAREERS, CAREER_DOMAINS } from '../data/careers.js';
import { filterCareers, formatSalaryRange } from '../utils/atlasFilter.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const QUICK_FILTER_DEFS = [
  { id: 'highDemand', label: 'High Demand' },
  { id: 'entryFriendly', label: 'Entry-Friendly' },
  { id: 'remoteFriendly', label: 'Remote-Friendly' },
  { id: 'lowCoding', label: 'Low Coding' },
];

export function renderCareerAtlasControls({
  query = '',
  domain = 'All Domains',
  quickFilters = [],
  currency = 'INR',
  filteredCount = CAREERS.length,
} = {}) {
  const quickSet = new Set(quickFilters);

  return `
    <div class="atlas-toolbar">
      <div class="atlas-search-row">
        <div class="atlas-search-wrap">
          <label for="atlas-search-input" class="sr-only">Search Career Atlas roles and skills</label>
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            id="atlas-search-input"
            class="search-input"
            value="${escapeHtml(query)}"
            placeholder="Search roles, tools, or domains (e.g., dbt, SpaceTech, LLM, Figma)..."
            autocomplete="off"
          >
        </div>

        <div class="atlas-toolbar-right">
          <span class="atlas-count tabular-nums">${filteredCount} of ${CAREERS.length} roles</span>
          <div class="currency-switch" role="group" aria-label="Career Atlas salary currency">
            <button
              type="button"
              class="currency-btn ${currency === 'INR' ? 'is-active' : ''}"
              data-currency-set="INR"
              aria-pressed="${currency === 'INR' ? 'true' : 'false'}"
            >INR (₹)</button>
            <button
              type="button"
              class="currency-btn ${currency === 'USD' ? 'is-active' : ''}"
              data-currency-set="USD"
              aria-pressed="${currency === 'USD' ? 'true' : 'false'}"
            >USD ($)</button>
          </div>
        </div>
      </div>

      <div class="atlas-filter-group" role="group" aria-label="Quick role filters">
        ${QUICK_FILTER_DEFS.map((qf) => `
          <button
            type="button"
            class="atlas-filter-btn ${quickSet.has(qf.id) ? 'is-active' : ''}"
            data-quick-filter="${qf.id}"
            aria-pressed="${quickSet.has(qf.id) ? 'true' : 'false'}"
          >${escapeHtml(qf.label)}</button>
        `).join('')}
      </div>

      <div class="atlas-domain-bar" role="group" aria-label="Filter by career domain">
        ${CAREER_DOMAINS.map((d) => `
          <button
            type="button"
            class="atlas-domain-btn ${domain === d ? 'is-active' : ''}"
            data-atlas-domain="${escapeHtml(d)}"
            aria-pressed="${domain === d ? 'true' : 'false'}"
          >${escapeHtml(d)}</button>
        `).join('')}
      </div>
    </div>
  `;
}

export function renderCareerAtlasGrid({
  query = '',
  domain = 'All Domains',
  quickFilters = [],
  currency = 'INR',
} = {}) {
  const matched = filterCareers(CAREERS, { query, domain, quickFilters });

  if (matched.length === 0) {
    return `
      <div class="atlas-empty">
        <p class="results-state-title">No roles matched your current filters</p>
        <p class="results-state-body">Try clearing one of the quick filters or broadening your domain search.</p>
        <button type="button" id="atlas-clear-filters" class="btn-secondary btn-sm">Clear Atlas Filters</button>
      </div>
    `;
  }

  return `
    <div class="atlas-grid">
      ${matched.map((career) => {
        const salary = formatSalaryRange(career, currency, 'entryToMid');
        const demandTone = career.demand === 'Very High' ? 'signal-emerald' : 'signal-cyan';
        const compTone = career.competition === 'Very High' ? 'signal-rose' : career.competition === 'High' ? 'signal-amber' : 'signal-emerald';

        return `
          <article class="atlas-card">
            <div class="atlas-card-top">
              <p class="atlas-card-domain">${escapeHtml(career.domain)}</p>
              <h3 class="atlas-card-title">${escapeHtml(career.title)}</h3>
              <p class="atlas-card-summary">${escapeHtml(career.summary)}</p>
            </div>

            <div class="atlas-card-meta">
              <div class="atlas-meta-row">
                <span class="atlas-meta-label">Entry–Mid Est.</span>
                <span class="atlas-meta-val tabular-nums">${escapeHtml(salary)}</span>
              </div>
              <div class="atlas-meta-row">
                <span class="atlas-meta-label">Market Signals</span>
                <span class="atlas-meta-signals">
                  <span class="${demandTone}">${escapeHtml(career.demand)} Demand</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span class="${compTone}">${escapeHtml(career.competition)} Comp.</span>
                </span>
              </div>
              <div class="atlas-meta-row">
                <span class="atlas-meta-label">Auto. Resilience</span>
                <span class="atlas-meta-val">${escapeHtml(career.automationResilience)}</span>
              </div>
            </div>

            <div class="atlas-card-skills">
              ${career.coreSkills.slice(0, 4).map((s) => escapeHtml(s)).join(' · ')}
            </div>

            <div class="atlas-card-footer">
              <button
                type="button"
                class="atlas-inspect-btn"
                data-open-career="${escapeHtml(career.id)}"
              >Inspect Trajectory Details →</button>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;
}

export function renderCareerDetailDrawer(career, currency = 'INR') {
  if (!career) return '';

  const entrySal = formatSalaryRange(career, currency, 'entry');
  const midSal = formatSalaryRange(career, currency, 'mid');
  const seniorSal = formatSalaryRange(career, currency, 'senior');

  return `
    <div class="drawer-header">
      <div>
        <p class="drawer-kicker">${escapeHtml(career.domain)}</p>
        <h2 id="career-drawer-title" class="drawer-title">${escapeHtml(career.title)}</h2>
      </div>
      <button type="button" id="close-career-drawer" class="drawer-close-btn" aria-label="Close career detail drawer">&times;</button>
    </div>

    <div class="drawer-body">
      <div class="drawer-signals-line">
        <span class="signal-emerald">${escapeHtml(career.demand)} Demand</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span class="signal-amber">${escapeHtml(career.competition)} Competition</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>${escapeHtml(career.automationResilience)} Automation Resilience</span>
      </div>

      <section class="drawer-section">
        <h3 class="drawer-section-title">Day-in-the-Life Execution</h3>
        <p class="drawer-text">${escapeHtml(career.dayInLife)}</p>
      </section>

      <section class="drawer-section">
        <h3 class="drawer-section-title">Estimated Compensation Progression (${currency})</h3>
        <p class="drawer-disclaimer">Estimated annual market ranges for planning and exploration—varies by company stage and city.</p>
        <div class="salary-progression-grid">
          <div class="salary-tier">
            <span class="salary-tier-label">Entry</span>
            <span class="salary-tier-val tabular-nums">${escapeHtml(entrySal)}</span>
          </div>
          <div class="salary-tier">
            <span class="salary-tier-label">Mid-Level</span>
            <span class="salary-tier-val tabular-nums">${escapeHtml(midSal)}</span>
          </div>
          <div class="salary-tier">
            <span class="salary-tier-label">Senior</span>
            <span class="salary-tier-val tabular-nums">${escapeHtml(seniorSal)}</span>
          </div>
        </div>
      </section>

      <section class="drawer-section">
        <h3 class="drawer-section-title">Core &amp; Bonus Skill Stack</h3>
        <dl class="drawer-kv-list">
          <div class="drawer-kv-row">
            <dt>Core Skills</dt>
            <dd>${career.coreSkills.map((s) => escapeHtml(s)).join(' · ')}</dd>
          </div>
          <div class="drawer-kv-row">
            <dt>Bonus Leverage</dt>
            <dd>${career.bonusSkills.map((s) => escapeHtml(s)).join(' · ')}</dd>
          </div>
          <div class="drawer-kv-row">
            <dt>Entry-Level Titles</dt>
            <dd>${career.entryTitles.map((s) => escapeHtml(s)).join(' · ')}</dd>
          </div>
        </dl>
      </section>

      <section class="drawer-section drawer-honesty-grid">
        <div>
          <h3 class="drawer-section-title signal-emerald">Honest Advantages</h3>
          <ul class="drawer-list">
            ${career.pros.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
          </ul>
        </div>
        <div>
          <h3 class="drawer-section-title signal-amber">Tough Realities</h3>
          <ul class="drawer-list">
            ${career.realities.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
          </ul>
        </div>
      </section>
    </div>

    <div class="drawer-footer">
      <button type="button" id="drawer-test-fit-btn" class="btn-primary btn-full" data-benchmark-id="${escapeHtml(career.id)}">
        Test My Fit for This Role
      </button>
    </div>
  `;
}

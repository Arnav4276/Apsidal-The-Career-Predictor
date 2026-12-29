import { simulateWhatIfOrbit } from '../utils/reportModel.js';
import { RELOCATION_OPTIONS } from '../utils/wizardModel.js';

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderMiniDeltaQuadrant(baseRole, sim) {
  const width = 280;
  const height = 180;
  const padL = 32;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (hp) => padL + (Math.min(100, Math.max(0, hp)) / 100) * plotW;
  const toY = (cf) => padT + (1 - Math.min(100, Math.max(0, cf)) / 100) * plotH;

  const bx = toX(baseRole.hiringProbability);
  const by = toY(baseRole.comfortFit);
  const sx = toX(sim.hiringProbability);
  const sy = toY(sim.comfortFit);
  const qx = toX(60);
  const qy = toY(65);

  return `
    <svg class="whatif-mini-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Baseline versus simulated quadrant position">
      <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" rx="4" fill="rgba(5,7,11,0.72)" stroke="rgba(255,255,255,0.1)" />
      <rect x="${qx}" y="${padT}" width="${padL + plotW - qx}" height="${qy - padT}" fill="rgba(52,211,153,0.06)" />
      <line x1="${qx}" y1="${padT}" x2="${qx}" y2="${padT + plotH}" stroke="rgba(255,255,255,0.14)" stroke-dasharray="3 3" />
      <line x1="${padL}" y1="${qy}" x2="${padL + plotW}" y2="${qy}" stroke="rgba(255,255,255,0.14)" stroke-dasharray="3 3" />

      <text x="${qx + 6}" y="${padT + 12}" fill="rgba(52,211,153,0.72)" font-size="8" font-family="JetBrains Mono, monospace">PEAK ORBIT</text>
      <text x="${padL + plotW / 2}" y="${height - 6}" text-anchor="middle" fill="#64748B" font-size="8.5" font-family="JetBrains Mono, monospace">Hiring Probability →</text>
      <text x="10" y="${padT + plotH / 2}" text-anchor="middle" transform="rotate(-90 10 ${padT + plotH / 2})" fill="#64748B" font-size="8.5" font-family="JetBrains Mono, monospace">Comfort</text>

      <line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${sx.toFixed(1)}" y2="${sy.toFixed(1)}" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="3 2" />
      <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5" fill="#0A0E17" stroke="#94A3B8" stroke-width="2" />
      <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="6" fill="#34D399" stroke="#05070B" stroke-width="1.5" />
    </svg>
  `;
}

export function renderWhatIfSimulator(selectedRole, simState) {
  if (!selectedRole) return '';

  const sim = simulateWhatIfOrbit(selectedRole, simState);
  const toggleableSkills = (selectedRole.missingSkills || []).slice(0, 5);
  const learnedSet = new Set((simState.learnedMissingSkills || []).map((s) => s.toLowerCase()));

  const deltaHiringSign = sim.deltaHiring > 0 ? `+${sim.deltaHiring}` : `${sim.deltaHiring}`;
  const deltaOverallSign = sim.deltaOverall > 0 ? `+${sim.deltaOverall}` : `${sim.deltaOverall}`;

  return `
    <section id="what-if-simulator-panel" class="report-panel whatif-panel" aria-labelledby="whatif-heading">
      <div class="report-panel-head">
        <div>
          <p class="section-kicker">Interactive Delta-V Simulator</p>
          <h3 id="whatif-heading" class="report-panel-title">What-If Orbit Simulator · ${escapeHtml(selectedRole.jobTitle)}</h3>
        </div>
        <button type="button" id="sim-reset-btn" class="btn-ghost btn-xs">Reset Simulation</button>
      </div>

      <div class="whatif-grid">
        <div class="whatif-controls">
          <div class="wizard-field-group">
            <span class="wizard-label">Simulate Closing Missing Priority Skills</span>
            ${toggleableSkills.length > 0 ? `
              <div class="whatif-skill-pills">
                ${toggleableSkills.map((skill) => {
                  const active = learnedSet.has(skill.toLowerCase());
                  return `
                    <button
                      type="button"
                      class="seg-btn seg-btn--sm ${active ? 'is-active' : ''}"
                      data-sim-skill="${escapeHtml(skill)}"
                      aria-pressed="${active ? 'true' : 'false'}"
                    >${active ? '✓ ' : '+ '}${escapeHtml(skill)}</button>
                  `;
                }).join('')}
              </div>
            ` : '<p class="wizard-hint">Zero missing skills remaining for this role — already full core coverage.</p>'}
          </div>

          <div class="wizard-field-group">
            <button
              type="button"
              id="sim-proof-toggle"
              class="seg-card seg-card--check ${simState.addInternshipOrProject ? 'is-active' : ''}"
              aria-pressed="${simState.addInternshipOrProject ? 'true' : 'false'}"
            >
              <span class="check-box" aria-hidden="true">${simState.addInternshipOrProject ? '✓' : ''}</span>
              <span>Add 1 Internship or Shipped Production Project (+11% Hiring Signal)</span>
            </button>
          </div>

          <div class="wizard-field-group">
            <div class="wizard-label-row">
              <label for="sim-hours-slider" class="wizard-label">Simulated Weekly Upskill Velocity</label>
              <span id="sim-hours-readout" class="bipolar-val tabular-nums">${simState.weeklyHours} hrs/wk</span>
            </div>
            <input
              type="range"
              id="sim-hours-slider"
              class="wizard-range"
              min="3"
              max="45"
              step="1"
              value="${simState.weeklyHours}"
            >
          </div>

          <div class="wizard-field-group">
            <span class="wizard-label">Relocation / Geography Flexibility</span>
            <div class="segmented-row">
              ${RELOCATION_OPTIONS.map((opt) => `
                <button
                  type="button"
                  class="seg-btn seg-btn--sm ${simState.relocationOpenness === opt ? 'is-active' : ''}"
                  data-sim-reloc="${escapeHtml(opt)}"
                  aria-pressed="${simState.relocationOpenness === opt ? 'true' : 'false'}"
                >${escapeHtml(opt)}</button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="whatif-output">
          <div class="whatif-metrics-row">
            <div class="whatif-metric-card">
              <span class="whatif-metric-label">Simulated Hiring Prob.</span>
              <div class="whatif-metric-val-wrap">
                <span class="whatif-metric-val signal-cyan tabular-nums">${sim.hiringProbability}%</span>
                <span class="whatif-delta ${sim.deltaHiring >= 0 ? 'signal-emerald' : 'signal-rose'} tabular-nums">${deltaHiringSign}%</span>
              </div>
            </div>
            <div class="whatif-metric-card">
              <span class="whatif-metric-label">Simulated Overall Score</span>
              <div class="whatif-metric-val-wrap">
                <span class="whatif-metric-val signal-emerald tabular-nums">${sim.overallScore}%</span>
                <span class="whatif-delta ${sim.deltaOverall >= 0 ? 'signal-emerald' : 'signal-rose'} tabular-nums">${deltaOverallSign}%</span>
              </div>
            </div>
            <div class="whatif-metric-card">
              <span class="whatif-metric-label">Time-to-Ready</span>
              <span class="whatif-metric-val signal-amber tabular-nums">${escapeHtml(sim.timeToReady)}</span>
            </div>
            <div class="whatif-metric-card">
              <span class="whatif-metric-label">Projected Quadrant</span>
              <span class="whatif-metric-val">${escapeHtml(sim.quadrant)}</span>
            </div>
          </div>

          <div class="whatif-preview-box">
            <div class="whatif-preview-legend">
              <span><span class="dot-legend dot-legend--base"></span> Baseline (${selectedRole.hiringProbability}%, ${selectedRole.comfortFit}%)</span>
              <span><span class="dot-legend dot-legend--sim"></span> Simulated (${sim.hiringProbability}%, ${sim.comfortFit}%)</span>
            </div>
            ${renderMiniDeltaQuadrant(selectedRole, sim)}
          </div>
        </div>
      </div>
    </section>
  `;
}

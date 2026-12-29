import { formatSalaryRange } from '../utils/atlasFilter.js';
import { TRANSITION_MESSAGES } from '../utils/reportModel.js';
import { renderWhatIfSimulator } from './WhatIfSimulator.js';

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderTransitionTelemetry(stepIndex = 0, totalRoles = 133) {
  const safeIndex = Math.min(TRANSITION_MESSAGES.length - 1, Math.max(0, stepIndex));
  const activeMsg = TRANSITION_MESSAGES[safeIndex];
  const pct = Math.round(((safeIndex + 1) / TRANSITION_MESSAGES.length) * 100);

  return `
    <div class="transition-telemetry-card" role="status" aria-live="polite">
      <div class="transition-orbit-ring" aria-hidden="true">
        <svg viewBox="0 0 120 120" class="transition-orbit-svg">
          <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5" />
          <ellipse cx="60" cy="60" rx="52" ry="26" transform="rotate(-24 60 60)" fill="none" stroke="rgba(56,189,248,0.42)" stroke-width="1.5" stroke-dasharray="6 4" />
          <circle cx="60" cy="60" r="7" fill="#38BDF8" />
          <circle cx="104" cy="40" r="4.5" fill="#34D399" />
        </svg>
      </div>
      <div class="transition-copy">
        <p class="transition-kicker tabular-nums">ORBITAL TELEMETRY SEQUENCE · ${pct}%</p>
        <h3 class="transition-headline">${escapeHtml(activeMsg)}</h3>
        <p class="transition-sub">Indexing dual-axis vectors across ${totalRoles} career definitions and work-style preferences.</p>
        <div class="transition-steps-list">
          ${TRANSITION_MESSAGES.map((msg, idx) => {
            const stateCls = idx < safeIndex ? 'is-done' : idx === safeIndex ? 'is-active' : '';
            return `<span class="transition-step-line ${stateCls}">${idx < safeIndex ? '✓' : idx === safeIndex ? '●' : '○'} ${escapeHtml(msg)}</span>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

export function renderQuadrantChartSvg(roles, selectedRoleTitle, pinnedCareer = null) {
  const width = 640;
  const height = 360;
  const padL = 54;
  const padR = 18;
  const padT = 26;
  const padB = 46;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (hp) => padL + (Math.min(100, Math.max(0, hp)) / 100) * plotW;
  const toY = (cf) => padT + (1 - Math.min(100, Math.max(0, cf)) / 100) * plotH;

  const qx = toX(60);
  const qy = toY(65);
  const plotRoles = roles.slice(0, 8);

  const rawNodes = plotRoles.map((role, idx) => {
    const shortName = role.jobTitle.length > 20 ? `${role.jobTitle.slice(0, 19)}…` : role.jobTitle;
    return {
      role,
      idx,
      shortName,
      estWidth: (shortName.length + 3) * 5.1 + 6,
      cx: toX(role.hiringProbability),
      cy: toY(role.comfortFit),
    };
  });

  const sortedByX = [...rawNodes].sort((a, b) => a.cx - b.cx);
  const medianCx = sortedByX[Math.floor(sortedByX.length / 2)]?.cx ?? qx;
  const minY = padT + 26;
  const maxY = padT + plotH - 22;
  const minGap = 16;

  const setPlacement = (item, placeRight) => {
    const labelX = placeRight ? item.cx + 11 : item.cx - 11;
    const xMin = placeRight ? labelX - 4 : labelX - item.estWidth;
    const xMax = placeRight ? labelX + item.estWidth : labelX + 4;
    return {
      ...item,
      placeRight,
      anchor: placeRight ? 'start' : 'end',
      labelX,
      xMin,
      xMax,
    };
  };

  const placed = rawNodes.map((item) => {
    let placeRight;
    if (item.cx + 11 + item.estWidth > padL + plotW - 4) {
      placeRight = false;
    } else if (item.cx - 11 - item.estWidth < padL + 4) {
      placeRight = true;
    } else if (Math.abs(item.cx - medianCx) < 12) {
      placeRight = item.idx % 2 === 1;
    } else {
      placeRight = item.cx >= medianCx;
    }
    return {
      ...setPlacement(item, placeRight),
      labelY: Math.min(maxY, Math.max(minY, item.cy + 3)),
    };
  });

  const boxesOverlapX = (a, b) => Math.min(a.xMax, b.xMax) > Math.max(a.xMin, b.xMin) - 8;

  // Resolve 2D collisions across ALL labels (including facing start vs end labels)
  const ordered = [...placed].sort((a, b) => a.labelY - b.labelY || a.cx - b.cx);
  for (let i = 0; i < ordered.length; i++) {
    let changed = true;
    let safety = 0;
    while (changed && safety < 20) {
      changed = false;
      safety += 1;
      for (let j = 0; j < i; j++) {
        if (boxesOverlapX(ordered[i], ordered[j]) && Math.abs(ordered[i].labelY - ordered[j].labelY) < minGap) {
          ordered[i].labelY = ordered[j].labelY + minGap;
          changed = true;
        }
      }
    }
  }

  // Pull bottom-overflowing labels back inside the plot frame while keeping 2D separation
  for (let i = ordered.length - 1; i >= 0; i--) {
    if (ordered[i].labelY > maxY) {
      ordered[i].labelY = maxY;
    }
    let changed = true;
    let safety = 0;
    while (changed && safety < 20) {
      changed = false;
      safety += 1;
      for (let j = i + 1; j < ordered.length; j++) {
        if (boxesOverlapX(ordered[i], ordered[j]) && Math.abs(ordered[j].labelY - ordered[i].labelY) < minGap) {
          const candidateY = Math.max(minY, ordered[j].labelY - minGap);
          if (candidateY < ordered[i].labelY) {
            ordered[i].labelY = candidateY;
            changed = true;
          }
        }
      }
    }
  }

  return `
    <svg class="quadrant-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Dual-axis quadrant scatter chart plotting Hiring Probability against Comfort Fit">
      <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" rx="6" fill="rgba(5,7,11,0.72)" stroke="rgba(255,255,255,0.1)" />

      <!-- Peak Orbit Quadrant Highlight -->
      <rect x="${qx}" y="${padT}" width="${padL + plotW - qx}" height="${qy - padT}" fill="rgba(52,211,153,0.06)" />
      <!-- Grid ticks -->
      ${[20, 40, 60, 80].map((v) => {
        const gx = toX(v);
        const gy = toY(v);
        return `
          <line x1="${gx}" y1="${padT}" x2="${gx}" y2="${padT + plotH}" stroke="rgba(255,255,255,0.04)" />
          <line x1="${padL}" y1="${gy}" x2="${padL + plotW}" y2="${gy}" stroke="rgba(255,255,255,0.04)" />
          <text x="${gx}" y="${padT + plotH + 16}" text-anchor="middle" fill="#64748B" font-size="10" font-family="JetBrains Mono, monospace">${v}%</text>
          <text x="${padL - 8}" y="${gy + 3}" text-anchor="end" fill="#64748B" font-size="10" font-family="JetBrains Mono, monospace">${v}%</text>
        `;
      }).join('')}

      <!-- Quadrant threshold lines -->
      <line x1="${qx}" y1="${padT}" x2="${qx}" y2="${padT + plotH}" stroke="rgba(56,189,248,0.28)" stroke-dasharray="5 4" />
      <line x1="${padL}" y1="${qy}" x2="${padL + plotW}" y2="${qy}" stroke="rgba(56,189,248,0.28)" stroke-dasharray="5 4" />

      <!-- Quadrant labels -->
      <text x="${padL + 10}" y="${padT + 18}" fill="rgba(129,140,248,0.85)" font-size="10" font-weight="600" font-family="JetBrains Mono, monospace">STRETCH ASPIRATION</text>
      <text x="${padL + plotW - 10}" y="${padT + 18}" text-anchor="end" fill="rgba(52,211,153,0.9)" font-size="10" font-weight="600" font-family="JetBrains Mono, monospace">PEAK ORBIT</text>
      <text x="${padL + 10}" y="${padT + plotH - 10}" fill="rgba(251,113,133,0.8)" font-size="10" font-weight="600" font-family="JetBrains Mono, monospace">HIGH FRICTION</text>
      <text x="${padL + plotW - 10}" y="${padT + plotH - 10}" text-anchor="end" fill="rgba(251,191,36,0.85)" font-size="10" font-weight="600" font-family="JetBrains Mono, monospace">SAFE LAUNCHPAD</text>

      <!-- Axis labels -->
      <text x="${padL + plotW / 2}" y="${height - 8}" text-anchor="middle" fill="#94A3B8" font-size="11" font-family="JetBrains Mono, monospace">Realistic Hiring Probability (%)</text>
      <text x="15" y="${padT + plotH / 2}" text-anchor="middle" transform="rotate(-90 15 ${padT + plotH / 2})" fill="#94A3B8" font-size="11" font-family="JetBrains Mono, monospace">Comfort &amp; Satisfaction Fit (%)</text>

      <!-- Role Dots -->
      ${ordered.map(({ role, idx, shortName, cx, cy, labelX, labelY, anchor, placeRight }) => {
        const isSelected = role.jobTitle === selectedRoleTitle;
        const isPinned = pinnedCareer && pinnedCareer.title.toLowerCase() === role.jobTitle.toLowerCase();
        const fill = isSelected ? '#34D399' : idx === 0 ? '#38BDF8' : '#818CF8';
        const lineEndX = placeRight ? labelX - 3 : labelX + 3;

        return `
          <g class="quadrant-dot-group ${isSelected ? 'is-selected' : ''}" data-select-report-role="${escapeHtml(role.jobTitle)}" tabindex="0" role="button" aria-label="Inspect ${escapeHtml(role.jobTitle)}: ${role.comfortFit}% comfort fit, ${role.hiringProbability}% hiring probability">
            ${isSelected ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="13" fill="rgba(52,211,153,0.18)" stroke="#34D399" stroke-width="1" />` : ''}
            ${isPinned ? `<rect x="${(cx - 8).toFixed(1)}" y="${(cy - 8).toFixed(1)}" width="16" height="16" transform="rotate(45 ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="none" stroke="#FBBF24" stroke-width="1.5" />` : ''}
            ${Math.abs(labelY - cy) > 6 ? `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${lineEndX.toFixed(1)}" y2="${(labelY - 3).toFixed(1)}" stroke="rgba(148,163,184,0.38)" stroke-width="1" />` : ''}
            <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${isSelected ? 7.5 : 5.5}" fill="${fill}" stroke="#05070B" stroke-width="1.5" />
            <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}" fill="${isSelected ? '#F1F5F9' : '#CBD5E1'}" font-size="${isSelected ? 10.5 : 9.5}" font-weight="${isSelected ? 600 : 500}" font-family="Plus Jakarta Sans, sans-serif" style="paint-order: stroke; stroke: #05070B; stroke-width: 4px; stroke-linejoin: round;">${idx + 1}. ${escapeHtml(shortName)}</text>
          </g>
        `;
      }).join('')}
    </svg>
  `;
}

export function renderRadarChartSvg(radarMetrics) {
  if (!radarMetrics) return '';
  const { axes, userProfile, roleBenchmark } = radarMetrics;
  const cx = 180;
  const cy = 148;
  const maxR = 96;
  const levels = [25, 50, 75, 100];

  const getPoint = (idx, pct) => {
    const angle = (-Math.PI / 2) + (idx * 2 * Math.PI) / axes.length;
    const r = (Math.min(100, Math.max(0, pct)) / 100) * maxR;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  };

  const toPolyPoints = (valsObj) =>
    axes
      .map((axis, idx) => {
        const pt = getPoint(idx, valsObj[axis] || 0);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  return `
    <svg class="radar-chart-svg" viewBox="0 0 360 300" role="img" aria-label="6-axis skill radar comparing Your Profile versus Role Benchmark">
      ${levels.map((lvl) => {
        const pts = axes
          .map((_, idx) => {
            const p = getPoint(idx, lvl);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" />`;
      }).join('')}

      ${axes.map((axis, idx) => {
        const outer = getPoint(idx, 100);
        const labelPt = getPoint(idx, 121);
        const anchor = labelPt.x < cx - 10 ? 'end' : labelPt.x > cx + 10 ? 'start' : 'middle';
        return `
          <line x1="${cx}" y1="${cy}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="rgba(255,255,255,0.1)" stroke-width="1" />
          <text x="${labelPt.x.toFixed(1)}" y="${(labelPt.y + 3).toFixed(1)}" text-anchor="${anchor}" fill="#94A3B8" font-size="10" font-family="JetBrains Mono, monospace">${escapeHtml(axis)}</text>
        `;
      }).join('')}

      <!-- Role Benchmark Polygon -->
      <polygon points="${toPolyPoints(roleBenchmark)}" fill="rgba(129,140,248,0.18)" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="4 3" />

      <!-- User Profile Polygon -->
      <polygon points="${toPolyPoints(userProfile)}" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" stroke-width="2" />

      ${axes.map((axis, idx) => {
        const p = getPoint(idx, userProfile[axis] || 0);
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#38BDF8" stroke="#05070B" stroke-width="1" />`;
      }).join('')}
    </svg>
  `;
}

function renderCompareRolesSection(report, compareTitles, currency) {
  const candidates = report.roles.slice(0, 8);
  const selectedCompare = candidates.filter((r) => compareTitles.includes(r.jobTitle)).slice(0, 3);

  return `
    <section id="compare-roles-panel" class="report-panel compare-panel" aria-labelledby="compare-heading">
      <div class="report-panel-head">
        <div>
          <p class="section-kicker">Side-by-Side Comparison</p>
          <h3 id="compare-heading" class="report-panel-title">Compare 2–3 Predicted Orbits</h3>
        </div>
        <span class="wizard-hint tabular-nums">${selectedCompare.length} / 3 selected</span>
      </div>

      <div class="compare-selector-row" role="group" aria-label="Select up to 3 predicted roles to compare">
        ${candidates.map((role) => {
          const isChecked = compareTitles.includes(role.jobTitle);
          const atLimit = !isChecked && selectedCompare.length >= 3;
          return `
            <button
              type="button"
              class="seg-btn seg-btn--sm ${isChecked ? 'is-active' : ''}"
              data-toggle-compare="${escapeHtml(role.jobTitle)}"
              aria-pressed="${isChecked ? 'true' : 'false'}"
              ${atLimit ? 'disabled' : ''}
            >${isChecked ? '✓ ' : ''}${escapeHtml(role.jobTitle)}</button>
          `;
        }).join('')}
      </div>

      ${selectedCompare.length >= 2 ? `
        <div class="compare-table-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Metric</th>
                ${selectedCompare.map((r) => `<th>${escapeHtml(r.jobTitle)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Overall Score</th>
                ${selectedCompare.map((r) => `<td class="tabular-nums signal-cyan">${r.overallScore}%</td>`).join('')}
              </tr>
              <tr>
                <th>Comfort Fit</th>
                ${selectedCompare.map((r) => `<td class="tabular-nums signal-emerald">${r.comfortFit}%</td>`).join('')}
              </tr>
              <tr>
                <th>Hiring Probability</th>
                ${selectedCompare.map((r) => `<td class="tabular-nums signal-cyan">${r.hiringProbability}%</td>`).join('')}
              </tr>
              <tr>
                <th>Quadrant</th>
                ${selectedCompare.map((r) => `<td>${escapeHtml(r.quadrant)}</td>`).join('')}
              </tr>
              <tr>
                <th>Entry Compensation</th>
                ${selectedCompare.map((r) => `<td class="tabular-nums">${escapeHtml(formatSalaryRange(r, currency, 'entry'))}</td>`).join('')}
              </tr>
              <tr>
                <th>Mid-Level Comp</th>
                ${selectedCompare.map((r) => `<td class="tabular-nums">${escapeHtml(formatSalaryRange(r, currency, 'mid'))}</td>`).join('')}
              </tr>
              <tr>
                <th>Time-to-Ready</th>
                ${selectedCompare.map((r) => `<td class="tabular-nums signal-amber">${escapeHtml(r.timeToReady)}</td>`).join('')}
              </tr>
              <tr>
                <th>Competition</th>
                ${selectedCompare.map((r) => `<td>${escapeHtml(r.competitionLevel)}</td>`).join('')}
              </tr>
              <tr>
                <th>Remote Friendliness</th>
                ${selectedCompare.map((r) => `<td>${r.remoteFriendly ? 'Remote / Hybrid Friendly' : 'Often Hybrid / On-Site'}</td>`).join('')}
              </tr>
              <tr>
                <th>Priority Gaps</th>
                ${selectedCompare.map((r) => `<td class="signal-amber">${r.missingSkills.length > 0 ? escapeHtml(r.missingSkills.slice(0, 4).join(', ')) : 'None'}</td>`).join('')}
              </tr>
            </tbody>
          </table>
        </div>
      ` : '<p class="wizard-hint">Select at least 2 roles above to inspect side-by-side trade-offs.</p>'}
    </section>
  `;
}

export function renderResultsDashboard({
  report,
  selectedRoleTitle,
  compareTitles = [],
  simState,
  isSavedToast = false,
  currency = 'INR',
}) {
  if (!report || !report.roles || report.roles.length === 0) return '';

  const selectedRole =
    report.roles.find((r) => r.jobTitle === selectedRoleTitle) || report.recommendedOrbit;

  const isGemini = report.engineLabel.toLowerCase().includes('gemini');

  return `
    <div class="apsidal-report-shell">
      <!-- 1. Top Verdict Header -->
      <div class="report-verdict-header">
        <div class="verdict-top-row">
          <div class="verdict-badges">
            <span class="engine-badge ${isGemini ? 'is-gemini' : 'is-offline'}">
              ${escapeHtml(report.engineLabel)}
            </span>
            <span class="quadrant-badge">${escapeHtml(report.recommendedOrbit.quadrant)}</span>
          </div>

          <div class="report-action-bar" role="toolbar" aria-label="Report actions">
            <button type="button" id="report-save-btn" class="btn-secondary btn-xs">${isSavedToast ? 'Saved ✓' : 'Save Orbit'}</button>
            <button type="button" id="report-compare-jump-btn" class="btn-ghost btn-xs">Compare Roles</button>
            <button type="button" id="report-whatif-jump-btn" class="btn-ghost btn-xs">What-If Simulator</button>
            <button type="button" id="report-advisor-btn" class="btn-secondary btn-xs">Ask Apsidal Advisor</button>
            <button type="button" id="report-print-btn" class="btn-ghost btn-xs">Print / Save PDF</button>
            <button type="button" id="report-export-btn" class="btn-ghost btn-xs">Export JSON</button>
            <button type="button" id="report-edit-inputs-btn" class="btn-ghost btn-xs">Edit Inputs</button>
          </div>
        </div>

        <div class="verdict-main">
          <p class="section-kicker">#1 Recommended Orbit · Best Balanced Alignment</p>
          <div class="verdict-title-row">
            <h3 class="verdict-role-title">${escapeHtml(report.recommendedOrbit.jobTitle)}</h3>
            <div class="verdict-score-cluster">
              <span class="verdict-overall tabular-nums">${report.recommendedOrbit.overallScore}%</span>
              <span class="verdict-overall-lbl">Overall Orbit</span>
            </div>
          </div>
          <p class="verdict-divergence">${escapeHtml(report.aiInsightSummary || report.divergenceNote)}</p>
        </div>

        <div class="verdict-callouts-grid">
          <article class="verdict-callout-card">
            <span class="callout-kicker signal-emerald">Highest Comfort Match</span>
            <div class="callout-row">
              <strong>${escapeHtml(report.highestComfortMatch.jobTitle)}</strong>
              <span class="tabular-nums signal-emerald">${report.highestComfortMatch.comfortFit}% Comfort</span>
            </div>
            <p class="callout-note">Best long-term work rhythm, domain alignment, and low-burnout sustainability.</p>
          </article>

          <article class="verdict-callout-card">
            <span class="callout-kicker signal-cyan">Highest Hiring Probability Right Now</span>
            <div class="callout-row">
              <strong>${escapeHtml(report.highestHiringMatch.jobTitle)}</strong>
              <span class="tabular-nums signal-cyan">${report.highestHiringMatch.hiringProbability}% Hiring Prob.</span>
            </div>
            <p class="callout-note">Strongest current proof-of-work and direct stack overlap for near-term shortlists.</p>
          </article>
        </div>
      </div>

      <!-- 2. Quadrant Chart + Top 5 Matches Selector -->
      <div class="report-quadrant-grid">
        <section class="report-panel" aria-labelledby="quadrant-heading">
          <div class="report-panel-head">
            <div>
              <p class="section-kicker">Dual-Axis Telemetry Map</p>
              <h3 id="quadrant-heading" class="report-panel-title">Comfort Fit vs. Hiring Probability</h3>
            </div>
            <span class="wizard-hint">Click any orbit dot to inspect</span>
          </div>
          <div class="quadrant-svg-wrap">
            ${renderQuadrantChartSvg(report.roles, selectedRole.jobTitle, report.pinnedCareer)}
          </div>
          ${report.pinnedCareer ? `
            <p class="quadrant-benchmark-note">Pinned Target Benchmark: <strong>${escapeHtml(report.pinnedCareer.title)}</strong></p>
          ` : ''}
        </section>

        <section class="report-panel" aria-labelledby="top5-heading">
          <div class="report-panel-head">
            <div>
              <p class="section-kicker">Top 5 Predicted Orbits</p>
              <h3 id="top5-heading" class="report-panel-title">Select Role to Inspect</h3>
            </div>
          </div>

          <div class="top5-cards-list">
            ${report.topFive.map((role, idx) => {
              const isSelected = role.jobTitle === selectedRole.jobTitle;
              return `
                <button
                  type="button"
                  class="top5-role-card ${isSelected ? 'is-selected' : ''}"
                  data-select-report-role="${escapeHtml(role.jobTitle)}"
                  aria-pressed="${isSelected ? 'true' : 'false'}"
                >
                  <div class="top5-card-top">
                    <div>
                      <span class="top5-rank tabular-nums">Orbit 0${idx + 1} · ${escapeHtml(role.quadrant)}</span>
                      <span class="top5-title">${escapeHtml(role.jobTitle)}</span>
                    </div>
                    <span class="top5-overall tabular-nums">${role.overallScore}%</span>
                  </div>
                  <div class="top5-meta-row tabular-nums">
                    <span class="signal-emerald">Comfort ${role.comfortFit}%</span>
                    <span>Hiring ${role.hiringProbability}%</span>
                    <span class="signal-amber">${escapeHtml(role.timeToReady)}</span>
                    <span>${escapeHtml(formatSalaryRange(role, currency, 'entryToMid'))}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </section>
      </div>

      <!-- 3. Detailed Inspector for Selected Role -->
      <section class="report-panel inspector-panel" aria-labelledby="inspector-heading">
        <div class="inspector-head">
          <div>
            <p class="section-kicker">${escapeHtml(selectedRole.domain)} · ${escapeHtml(selectedRole.quadrant)}</p>
            <h3 id="inspector-heading" class="inspector-title">${escapeHtml(selectedRole.jobTitle)} — Full Orbital Brief</h3>
            <p class="inspector-summary">${escapeHtml(selectedRole.summary)}</p>
          </div>
          <div class="inspector-kpi-strip">
            <div class="inspector-kpi">
              <span class="kpi-label">Overall</span>
              <strong class="tabular-nums signal-cyan">${selectedRole.overallScore}%</strong>
            </div>
            <div class="inspector-kpi">
              <span class="kpi-label">Comfort</span>
              <strong class="tabular-nums signal-emerald">${selectedRole.comfortFit}%</strong>
            </div>
            <div class="inspector-kpi">
              <span class="kpi-label">Hiring Prob.</span>
              <strong class="tabular-nums signal-cyan">${selectedRole.hiringProbability}%</strong>
            </div>
            <div class="inspector-kpi">
              <span class="kpi-label">Time-to-Ready</span>
              <strong class="tabular-nums signal-amber">${escapeHtml(selectedRole.timeToReady)}</strong>
            </div>
            <div class="inspector-kpi">
              <span class="kpi-label">Competition</span>
              <strong>${escapeHtml(selectedRole.competitionLevel)}</strong>
            </div>
          </div>
        </div>

        <!-- Salary Estimates -->
        <div class="salary-progression-grid">
          <div class="salary-tier">
            <span class="salary-tier-label">Entry Band (${currency})</span>
            <span class="salary-tier-val tabular-nums">${escapeHtml(formatSalaryRange(selectedRole, currency, 'entry'))}</span>
          </div>
          <div class="salary-tier">
            <span class="salary-tier-label">Mid-Level Band (${currency})</span>
            <span class="salary-tier-val tabular-nums">${escapeHtml(formatSalaryRange(selectedRole, currency, 'mid'))}</span>
          </div>
          <div class="salary-tier">
            <span class="salary-tier-label">Senior Band (${currency})</span>
            <span class="salary-tier-val tabular-nums">${escapeHtml(formatSalaryRange(selectedRole, currency, 'senior'))}</span>
          </div>
        </div>

        <!-- Explainable Breakdown & 6-Axis Radar -->
        <div class="inspector-two-col">
          <div class="explain-block">
            <h4 class="drawer-section-title">Why Apsidal Picked This</h4>

            <div class="explain-group">
              <p class="explain-subhead signal-emerald">Strength Drivers</p>
              <ul class="drawer-list">
                ${selectedRole.strengthDrivers.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
              </ul>
            </div>

            <div class="explain-group">
              <p class="explain-subhead signal-rose">Friction &amp; Risk Factors (Blunt Reality)</p>
              <ul class="drawer-list">
                ${selectedRole.frictionRisks.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
              </ul>
            </div>

            <div class="explain-group">
              <p class="explain-subhead">Skill Gap Audit</p>
              <div class="skill-gap-lists">
                <div>
                  <span class="wizard-hint">Matched Stack (${selectedRole.matchedSkills.length})</span>
                  <div class="atlas-skills-wrap">
                    ${selectedRole.matchedSkills.length > 0
                      ? selectedRole.matchedSkills.map((s) => `<span class="atlas-skill-chip is-matched">✓ ${escapeHtml(s)}</span>`).join('')
                      : '<span class="wizard-hint">No exact vector term matched yet</span>'}
                  </div>
                </div>
                <div>
                  <span class="wizard-hint">Missing Priority Delta (${selectedRole.missingSkills.length})</span>
                  <div class="atlas-skills-wrap">
                    ${selectedRole.missingSkills.length > 0
                      ? selectedRole.missingSkills.map((s) => `<span class="atlas-skill-chip is-missing">${escapeHtml(s)}</span>`).join('')
                      : '<span class="atlas-skill-chip is-matched">Zero critical skill gaps</span>'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="radar-block">
            <div class="radar-head">
              <h4 class="drawer-section-title">6-Axis Capability Radar</h4>
              <div class="radar-legend">
                <span><span class="dot-legend dot-legend--sim-cyan"></span> Your Profile</span>
                <span><span class="dot-legend dot-legend--bench"></span> Role Benchmark</span>
              </div>
            </div>
            ${renderRadarChartSvg(selectedRole.radarMetrics)}
          </div>
        </div>

        <!-- Personalized Phase-by-Phase Roadmap -->
        <div class="roadmap-section">
          <h4 class="drawer-section-title">Personalized Transition Roadmap</h4>
          <div class="roadmap-stages-grid">
            ${selectedRole.roadmap.stages.map((st) => `
              <article class="roadmap-stage-card">
                <div class="roadmap-stage-top">
                  <span class="roadmap-phase tabular-nums">${escapeHtml(st.phase)}</span>
                  <span class="roadmap-duration tabular-nums">${escapeHtml(st.duration)}</span>
                </div>
                <h5 class="roadmap-stage-title">${escapeHtml(st.title)}</h5>
                <p class="roadmap-stage-action">${escapeHtml(st.action)}</p>
              </article>
            `).join('')}
          </div>

          <div class="roadmap-extras-grid">
            <div class="roadmap-extra-card">
              <p class="explain-subhead">Concrete Portfolio Projects to Build</p>
              <ul class="drawer-list">
                ${selectedRole.roadmap.projectIdeas.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
              </ul>
            </div>

            <div class="roadmap-extra-card">
              <p class="explain-subhead">Key Focus Tools &amp; Realistic Entry Titles</p>
              <div class="roadmap-tags-block">
                <span class="wizard-hint">Focus Tools</span>
                <div class="atlas-skills-wrap">
                  ${selectedRole.roadmap.focusTools.map((t) => `<span class="atlas-skill-chip">${escapeHtml(t)}</span>`).join('')}
                </div>
              </div>
              <div class="roadmap-tags-block">
                <span class="wizard-hint">Realistic Entry Titles</span>
                <div class="atlas-skills-wrap">
                  ${selectedRole.roadmap.entryTitles.map((t) => `<span class="atlas-skill-chip is-core">${escapeHtml(t)}</span>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. Interactive What-If Orbit Simulator -->
      ${renderWhatIfSimulator(selectedRole, simState)}

      <!-- 5. Side-by-Side Compare View -->
      ${renderCompareRolesSection(report, compareTitles, currency)}
    </div>
  `;
}

import { HERO_PERSONAS } from '../data/careers.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderHeroTelemetryPreview({ activePersonaId = 'builder', currency = 'INR' } = {}) {
  const persona = HERO_PERSONAS.find((p) => p.id === activePersonaId) || HERO_PERSONAS[0];
  const salaryText = currency === 'USD' ? persona.salaryUSD : persona.salaryINR;

  // Mini SVG orbital coordinate interpolation for the active persona's apoapsis angle
  const angleRad = (persona.apoapsisAngle * Math.PI) / 180;
  const cx = 140;
  const cy = 78;
  const rx = 104;
  const ry = 42;
  const tilt = -0.35;
  const ex = rx * Math.cos(angleRad);
  const ey = ry * Math.sin(angleRad);
  const apoX = cx + ex * Math.cos(tilt) - ey * Math.sin(tilt);
  const apoY = cy + ex * Math.sin(tilt) + ey * Math.cos(tilt);

  const periX = cx - ex * Math.cos(tilt) + ey * Math.sin(tilt);
  const periY = cy - ex * Math.sin(tilt) - ey * Math.cos(tilt);

  return `
    <div class="telemetry-preview-card" aria-label="Live Telemetry Preview widget">
      <div class="telemetry-header">
        <span class="telemetry-title">Live Telemetry Preview</span>
        <div class="currency-switch" role="group" aria-label="Currency display toggle">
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

      <div class="persona-tabs" role="tablist" aria-label="Sample telemetry profiles">
        ${HERO_PERSONAS.map((p) => `
          <button
            type="button"
            role="tab"
            class="persona-tab ${p.id === persona.id ? 'is-active' : ''}"
            data-persona-id="${escapeHtml(p.id)}"
            aria-selected="${p.id === persona.id ? 'true' : 'false'}"
          >${escapeHtml(p.label)}</button>
        `).join('')}
      </div>

      <div class="preview-body">
        <div class="preview-role-row">
          <div>
            <p class="preview-persona-meta">${escapeHtml(persona.personaTag)}</p>
            <h2 class="preview-role-title">${escapeHtml(persona.targetRole)}</h2>
          </div>
          <div class="preview-salary-block">
            <span class="preview-salary tabular-nums">${escapeHtml(salaryText)}</span>
            <span class="preview-salary-label">Est. Market Range</span>
          </div>
        </div>

        <svg class="preview-mini-svg" viewBox="0 0 280 156" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mini orbital trajectory preview for ${escapeHtml(persona.targetRole)}">
          <defs>
            <linearGradient id="preview-axis-grad" x1="${periX.toFixed(1)}" y1="${periY.toFixed(1)}" x2="${apoX.toFixed(1)}" y2="${apoY.toFixed(1)}" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#94A3B8" stop-opacity="0.7" />
              <stop offset="55%" stop-color="#818CF8" stop-opacity="0.9" />
              <stop offset="100%" stop-color="#38BDF8" stop-opacity="1" />
            </linearGradient>
          </defs>

          <g stroke="rgba(255,255,255,0.05)" stroke-width="1">
            <line x1="20" y1="78" x2="260" y2="78" stroke-dasharray="2 5" />
            <line x1="140" y1="14" x2="140" y2="142" stroke-dasharray="2 5" />
          </g>

          <ellipse
            cx="140"
            cy="78"
            rx="104"
            ry="42"
            transform="rotate(-20 140 78)"
            stroke="rgba(148, 163, 184, 0.38)"
            stroke-width="1.25"
          />
          <ellipse
            cx="140"
            cy="78"
            rx="120"
            ry="50"
            transform="rotate(-20 140 78)"
            stroke="rgba(129, 140, 248, 0.2)"
            stroke-width="1"
            stroke-dasharray="3 4"
          />

          <line
            x1="${periX.toFixed(1)}"
            y1="${periY.toFixed(1)}"
            x2="${apoX.toFixed(1)}"
            y2="${apoY.toFixed(1)}"
            stroke="url(#preview-axis-grad)"
            stroke-width="1.6"
            stroke-linecap="round"
          />

          <circle cx="${periX.toFixed(1)}" cy="${periY.toFixed(1)}" r="4" fill="#94A3B8" stroke="#05070B" stroke-width="1.2" />
          <circle cx="${apoX.toFixed(1)}" cy="${apoY.toFixed(1)}" r="10" fill="rgba(56, 189, 248, 0.22)" />
          <circle cx="${apoX.toFixed(1)}" cy="${apoY.toFixed(1)}" r="4.8" fill="#38BDF8" stroke="#05070B" stroke-width="1.2" />

          <text x="${Math.max(24, periX - 4).toFixed(1)}" y="${Math.min(148, periY + 18).toFixed(1)}" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="9.5" text-anchor="middle">PERIAPSIS</text>
          <text x="${Math.min(242, apoX + 2).toFixed(1)}" y="${Math.max(16, apoY - 14).toFixed(1)}" fill="#38BDF8" font-family="JetBrains Mono, monospace" font-size="9.5" text-anchor="middle">APOAPSIS</text>
        </svg>

        <div class="preview-metrics-row">
          <div class="preview-metric">
            <span class="preview-metric-val preview-metric-val--emerald tabular-nums">${persona.comfortFit}%</span>
            <span class="preview-metric-lbl">Comfort Fit</span>
          </div>
          <div class="preview-metric">
            <span class="preview-metric-val preview-metric-val--cyan tabular-nums">${persona.hiringProbability}%</span>
            <span class="preview-metric-lbl">Hiring Prob.</span>
          </div>
          <div class="preview-metric">
            <span class="preview-metric-val preview-metric-val--amber tabular-nums">${escapeHtml(persona.readinessGap)}</span>
            <span class="preview-metric-lbl">Readiness Gap</span>
          </div>
        </div>

        <p class="preview-summary">${escapeHtml(persona.summary)}</p>
      </div>
    </div>
  `;
}

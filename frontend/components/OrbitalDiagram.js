/**
 * Precision Orbital Telemetry Diagram for the Apsidal Hero & Trajectory Stage.
 * Renders the elliptical orbit, apsidal line, focal mass (market gravity),
 * periapsis (launch velocity), and apoapsis (peak orbit).
 */

export function renderOrbitalDiagram({
  selectedCount = 0,
  topRole = null,
  topScore = 0,
} = {}) {
  const hasPrediction = Boolean(topRole && topScore > 0);
  const apoapsisLabel = hasPrediction ? topRole : 'Peak Career Orbit';
  const scoreLabel = hasPrediction ? `${topScore.toFixed(1)}% Alignment` : 'Awaiting Skill Vector';
  const periapsisLabel =
    selectedCount > 0
      ? `${selectedCount} Skill${selectedCount === 1 ? '' : 's'} Loaded`
      : 'Skills · Energy · Proof';

  return `
    <div class="telemetry-stage" aria-label="Orbital trajectory schematic linking Periapsis to Apoapsis">
      <div class="telemetry-header">
        <span class="telemetry-title">Orbital Axis Schematic</span>
        <span class="telemetry-coord">${hasPrediction ? 'TRAJECTORY SOLVED' : 'AXIS CALIBRATED'}</span>
      </div>

      <svg class="orbital-schematic-svg" viewBox="0 0 480 330" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram of elliptical orbit with Periapsis at bottom-left and Apoapsis at top-right connected by the Apsidal Line">
        <defs>
          <radialGradient id="diag-cyan-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#818CF8" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="diag-axis-stroke" x1="118" y1="246" x2="362" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#64748B" stop-opacity="0.75" />
            <stop offset="50%" stop-color="#818CF8" stop-opacity="0.88" />
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="1" />
          </linearGradient>
        </defs>

        <!-- Subtle precision coordinate grid -->
        <g stroke="rgba(255,255,255,0.06)" stroke-width="1">
          <line x1="36" y1="86" x2="444" y2="86" stroke-dasharray="2 6" />
          <line x1="36" y1="166" x2="444" y2="166" stroke-dasharray="2 6" />
          <line x1="36" y1="246" x2="444" y2="246" stroke-dasharray="2 6" />
          <line x1="140" y1="26" x2="140" y2="304" stroke-dasharray="2 6" />
          <line x1="240" y1="26" x2="240" y2="304" stroke-dasharray="2 6" />
          <line x1="340" y1="26" x2="340" y2="304" stroke-dasharray="2 6" />
        </g>

        <!-- Secondary reference orbit -->
        <ellipse
          cx="240"
          cy="166"
          rx="168"
          ry="84"
          transform="rotate(-33.3 240 166)"
          stroke="rgba(129, 140, 248, 0.24)"
          stroke-width="1"
          stroke-dasharray="4 4"
        />

        <!-- Primary elliptical trajectory -->
        <ellipse
          cx="240"
          cy="166"
          rx="146"
          ry="72"
          transform="rotate(-33.3 240 166)"
          stroke="rgba(148, 163, 184, 0.45)"
          stroke-width="1.5"
        />

        <!-- Market Gravity Focal Point -->
        <circle cx="192" cy="197" r="13" stroke="rgba(148, 163, 184, 0.35)" stroke-width="1" stroke-dasharray="3 3" />
        <circle cx="192" cy="197" r="3.5" fill="#94A3B8" />
        <text
          x="206"
          y="214"
          fill="#94A3B8"
          font-family="JetBrains Mono, monospace"
          font-size="9.5"
          letter-spacing="0.06em"
          style="paint-order: stroke; stroke: #0A0E17; stroke-width: 5px; stroke-linejoin: round;"
        >MARKET GRAVITY FOCUS</text>

        <!-- Apsidal Line connecting Periapsis and Apoapsis -->
        <line
          x1="118"
          y1="246"
          x2="362"
          y2="86"
          stroke="url(#diag-axis-stroke)"
          stroke-width="1.8"
          stroke-linecap="round"
        />

        <!-- Midpoint annotation along apsidal line -->
        <text
          x="240"
          y="150"
          transform="rotate(-33.3 240 150)"
          fill="#94A3B8"
          font-family="JetBrains Mono, monospace"
          font-size="10"
          letter-spacing="0.12em"
          text-anchor="middle"
          style="paint-order: stroke; stroke: #0A0E17; stroke-width: 5px; stroke-linejoin: round;"
        >APSIDAL LINE</text>

        <!-- Periapsis Node (bottom-left) -->
        <circle cx="118" cy="246" r="12" fill="#94A3B8" fill-opacity="0.14" />
        <circle cx="118" cy="246" r="5" fill="#94A3B8" stroke="#05070B" stroke-width="1.5" />
        <text
          x="44"
          y="282"
          fill="#F1F5F9"
          font-family="Space Grotesk, sans-serif"
          font-size="12"
          font-weight="600"
          style="paint-order: stroke; stroke: #0A0E17; stroke-width: 5px; stroke-linejoin: round;"
        >Periapsis</text>
        <text
          x="44"
          y="298"
          fill="#94A3B8"
          font-family="JetBrains Mono, monospace"
          font-size="10"
          style="paint-order: stroke; stroke: #0A0E17; stroke-width: 5px; stroke-linejoin: round;"
        >${escapeSvgText(periapsisLabel)}</text>

        <!-- Apoapsis Node (top-right) -->
        <circle cx="362" cy="86" r="20" fill="url(#diag-cyan-glow)" />
        <circle cx="362" cy="86" r="6" fill="#38BDF8" stroke="#05070B" stroke-width="1.5" />
        <text
          x="362"
          y="36"
          fill="#F1F5F9"
          font-family="Space Grotesk, sans-serif"
          font-size="12"
          font-weight="600"
          text-anchor="middle"
          style="paint-order: stroke; stroke: #0A0E17; stroke-width: 5px; stroke-linejoin: round;"
        >Apoapsis</text>
        <text
          x="362"
          y="52"
          fill="#38BDF8"
          font-family="JetBrains Mono, monospace"
          font-size="10"
          text-anchor="middle"
          style="paint-order: stroke; stroke: #0A0E17; stroke-width: 5px; stroke-linejoin: round;"
        >${escapeSvgText(apoapsisLabel)}</text>
      </svg>

      <div class="telemetry-footer">
        <div class="telemetry-stat">
          <span class="telemetry-stat-label">Periapsis Input</span>
          <span class="telemetry-stat-value">${selectedCount} ${selectedCount === 1 ? 'skill' : 'skills'}</span>
        </div>
        <div class="telemetry-stat">
          <span class="telemetry-stat-label">Apoapsis Vector</span>
          <span class="telemetry-stat-value telemetry-stat-value--cyan">${escapeSvgText(scoreLabel)}</span>
        </div>
      </div>
    </div>
  `;
}

function escapeSvgText(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

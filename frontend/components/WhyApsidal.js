import { WHY_APSIDAL_NODES } from '../data/careers.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderWhyApsidal(activeNodeId = 'axis') {
  const activeNode = WHY_APSIDAL_NODES.find((n) => n.id === activeNodeId) || WHY_APSIDAL_NODES[1];

  return `
    <div class="why-apsidal-grid">
      <!-- Interactive Elliptical Orbit Diagram -->
      <div class="why-diagram-panel">
        <div class="why-diagram-head">
          <span class="telemetry-title">Interactive Orbital Mechanics Schematic</span>
          <span class="telemetry-coord">Select Node</span>
        </div>

        <div class="why-orbit-stage">
          <svg class="why-orbit-svg" viewBox="0 0 520 260" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="why-axis-line" x1="88" y1="204" x2="432" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#94A3B8" stop-opacity="0.7" />
                <stop offset="50%" stop-color="#818CF8" stop-opacity="0.95" />
                <stop offset="100%" stop-color="#38BDF8" stop-opacity="1" />
              </linearGradient>
            </defs>
            <ellipse
              cx="260"
              cy="130"
              rx="206"
              ry="84"
              transform="rotate(-23.2 260 130)"
              stroke="rgba(148, 163, 184, 0.36)"
              stroke-width="1.5"
            />
            <ellipse
              cx="260"
              cy="130"
              rx="232"
              ry="98"
              transform="rotate(-23.2 260 130)"
              stroke="rgba(129, 140, 248, 0.18)"
              stroke-width="1"
              stroke-dasharray="4 5"
            />
            <line
              x1="88"
              y1="204"
              x2="432"
              y2="56"
              stroke="url(#why-axis-line)"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>

          <!-- Accessible interactive node buttons positioned along the apsidal axis -->
          <button
            type="button"
            class="orbit-node-btn orbit-node-btn--periapsis ${activeNode.id === 'periapsis' ? 'is-active' : ''}"
            data-why-node="periapsis"
            aria-pressed="${activeNode.id === 'periapsis' ? 'true' : 'false'}"
          >
            <span class="orbit-node-marker orbit-node-marker--peri"></span>
            <span class="orbit-node-text">Periapsis (Launch)</span>
          </button>

          <button
            type="button"
            class="orbit-node-btn orbit-node-btn--axis ${activeNode.id === 'axis' ? 'is-active' : ''}"
            data-why-node="axis"
            aria-pressed="${activeNode.id === 'axis' ? 'true' : 'false'}"
          >
            <span class="orbit-node-marker orbit-node-marker--axis"></span>
            <span class="orbit-node-text">The Apsidal Axis</span>
          </button>

          <button
            type="button"
            class="orbit-node-btn orbit-node-btn--apoapsis ${activeNode.id === 'apoapsis' ? 'is-active' : ''}"
            data-why-node="apoapsis"
            aria-pressed="${activeNode.id === 'apoapsis' ? 'true' : 'false'}"
          >
            <span class="orbit-node-marker orbit-node-marker--apo"></span>
            <span class="orbit-node-text">Apoapsis (Peak Orbit)</span>
          </button>
        </div>
      </div>

      <!-- Active Node Readout -->
      <article class="why-detail-panel" aria-live="polite">
        <p class="why-detail-tag">${escapeHtml(activeNode.tag)}</p>
        <h3 class="why-detail-title">${escapeHtml(activeNode.label)} — ${escapeHtml(activeNode.title)}</h3>
        <p class="why-detail-body">${escapeHtml(activeNode.summary)}</p>
        <div class="why-detail-signals">
          ${activeNode.signals.map((sig) => `<span class="why-signal-item">${escapeHtml(sig)}</span>`).join('<span class="meta-sep" aria-hidden="true">·</span>')}
        </div>
      </article>
    </div>

    <!-- Honest 3-Card Comparison: Guesswork Quizzes vs. Apsidal Dual-Axis -->
    <div class="comparison-grid" aria-label="Comparison between typical career quizzes and Apsidal">
      <article class="comparison-card">
        <p class="comparison-kicker">22 Modern Roles Mapped</p>
        <h3 class="comparison-title">Empirical Market Reality vs. Static Archetypes</h3>
        <p class="comparison-body">
          Typical career quizzes sort you into generic personality buckets. Apsidal scores your stack against real-world job requirements, competition density, and automation resilience.
        </p>
      </article>

      <article class="comparison-card">
        <p class="comparison-kicker">Dual-Axis Scoring</p>
        <h3 class="comparison-title">Comfort Fit + Hiring Probability</h3>
        <p class="comparison-body">
          High curiosity alone won't clear a hiring bar, and high market demand causes burnout if the work style clashes. Apsidal surfaces both axes independently so tradeoffs stay visible.
        </p>
      </article>

      <article class="comparison-card">
        <p class="comparison-kicker">Constraint-Aware Roadmaps</p>
        <h3 class="comparison-title">Actionable Deltas vs. Vague Inspiration</h3>
        <p class="comparison-body">
          Instead of generic encouragement, Apsidal isolates the exact missing skills between your periapsis vector and target role so you know what to learn next.
        </p>
      </article>
    </div>
  `;
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const ADVISOR_STARTER_PROMPTS = [
  'Which single project should I build first to maximize shortlist probability?',
  'How can I transition into my #1 Recommended Orbit within 4 months?',
  'Explain the trade-off between my Highest Comfort and Highest Hiring matches.',
];

export function renderAdvisorDrawer({
  report,
  advisorAvailable = false,
  messages = [],
  isLoading = false,
  errorNotice = '',
}) {
  const recommendedTitle = report?.recommendedOrbit?.jobTitle || 'your target orbit';

  return `
    <div class="drawer-header">
      <div>
        <p class="drawer-kicker">Contextual Trajectory Mentor · ${advisorAvailable ? 'Gemini Connected' : 'Offline Notice'}</p>
        <h2 id="advisor-drawer-title" class="drawer-title">Ask Apsidal Advisor</h2>
      </div>
      <button type="button" id="close-advisor-drawer" class="drawer-close-btn" aria-label="Close Apsidal Advisor drawer">&times;</button>
    </div>

    <div class="drawer-body advisor-drawer-body">
      <div class="advisor-context-bar">
        <span>Active Report Context: <strong>${escapeHtml(recommendedTitle)}</strong></span>
        ${report ? `<span class="tabular-nums">${report.recommendedOrbit.comfortFit}% Comfort · ${report.recommendedOrbit.hiringProbability}% Hiring</span>` : ''}
      </div>

      ${!advisorAvailable ? `
        <div class="honesty-disclosure" role="note">
          <div class="honesty-disclosure-label">Server Gemini Key Not Configured</div>
          <p class="honesty-disclosure-body">
            Live AI Advisor chat activates automatically when <code>GEMINI_API_KEY</code> is configured on the server. All offline trajectory scoring, radar breakdowns, roadmaps, and What-If simulations remain active—or ask our live <strong>Quasar AI</strong> assistant right away.
          </p>
        </div>
      ` : ''}

      <div class="advisor-context-bar advisor-quasar-handoff">
        <span>Have general doubts on skills, concepts, or careers?</span>
        <button type="button" id="open-quasar-from-advisor-btn" class="btn-secondary btn-xs">Open Quasar AI →</button>
      </div>

      <div class="advisor-starters">
        <span class="wizard-hint">Quick Questions</span>
        <div class="advisor-starter-list">
          ${ADVISOR_STARTER_PROMPTS.map((q) => `
            <button
              type="button"
              class="advisor-starter-btn"
              data-advisor-prompt="${escapeHtml(q)}"
              ${isLoading || !advisorAvailable ? 'disabled' : ''}
            >${escapeHtml(q)}</button>
          `).join('')}
        </div>
      </div>

      <div id="advisor-messages-list" class="advisor-messages-list" aria-live="polite">
        ${messages.length === 0 ? `
          <div class="results-state">
            <p class="results-state-title">${advisorAvailable ? 'Ask about your Apsidal Report' : 'Offline Mode Active'}</p>
            <p class="results-state-body">${advisorAvailable
              ? `Ask which missing skill gives the highest delta-V boost, how to position your portfolio, or how to bridge into ${escapeHtml(recommendedTitle)}.`
              : `Your full Apsidal Report, 6-axis radar, personalized transition roadmap, and What-If Simulator for ${escapeHtml(recommendedTitle)} are ready without an API key.`}</p>
          </div>
        ` : messages.map((msg) => `
          <article class="advisor-msg ${msg.role === 'user' ? 'is-user' : 'is-assistant'}">
            <span class="advisor-msg-role">${msg.role === 'user' ? 'You' : 'Apsidal Advisor'}</span>
            <p class="advisor-msg-text">${escapeHtml(msg.content)}</p>
          </article>
        `).join('')}

        ${isLoading ? `
          <article class="advisor-msg is-assistant">
            <span class="advisor-msg-role">Apsidal Advisor</span>
            <p class="advisor-msg-text">Analyzing your orbital telemetry...</p>
          </article>
        ` : ''}
      </div>

      ${errorNotice ? `<div class="error-banner" role="alert">${escapeHtml(errorNotice)}</div>` : ''}
    </div>

    <form id="advisor-form" class="drawer-footer advisor-composer">
      <label for="advisor-question-input" class="sr-only">Ask a question about your career report</label>
      <input
        type="text"
        id="advisor-question-input"
        class="wizard-text-input"
        placeholder="${advisorAvailable ? 'Ask about projects, skills, timelines, or role trade-offs...' : 'Live AI chat unavailable without server GEMINI_API_KEY'}"
        maxlength="400"
        ${isLoading || !advisorAvailable ? 'disabled' : ''}
      >
      <button type="submit" id="advisor-send-btn" class="btn-primary btn-sm" ${isLoading || !advisorAvailable ? 'disabled' : ''}>Send</button>
    </form>
  `;
}

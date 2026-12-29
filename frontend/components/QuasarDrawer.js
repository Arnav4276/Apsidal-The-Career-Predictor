const TRUSTED_QUASAR_ORIGIN = 'https://quasar-theaichatbot.vercel.app';

export function getTrustedQuasarUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'https:' || parsed.origin !== TRUSTED_QUASAR_ORIGIN) {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export function buildQuasarContextSnippet(report, draft = {}, currency = 'INR') {
  const skills = Object.entries(draft.skillProficiencies || {})
    .slice(0, 8)
    .map(([skill, level]) => `${skill} (${level})`)
    .join(', ');

  if (!report || !report.recommendedOrbit) {
    if (!skills) return '';
    return `Stage: ${draft.stage || 'Candidate'}, Skills: ${skills}`;
  }

  const top = report.recommendedOrbit;
  const missing = (top.missingSkills || []).slice(0, 5).join(', ') || 'None';
  return `Top Orbit: ${top.jobTitle} (${top.overallScore}% overall, ${top.comfortFit}% comfort, ${top.hiringProbability}% hiring, ${currency}), Gaps: ${missing}${skills ? `, Skills: ${skills}` : ''}`;
}

export function getQuasarStarterQuestions(report) {
  if (report?.recommendedOrbit) {
    const role = report.recommendedOrbit.jobTitle;
    return [
      `Why is ${role} my #1 Orbit match?`,
      'How do I close my missing skills fastest?',
    ];
  }
  return [
    'Which skills should I focus on learning first?',
    'How do I decide between comfort and salary?',
  ];
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderQuasarPopup({
  quasarUrl,
  report = null,
  hasContext = false,
  includeContext = true,
  messages = [],
  isLoading = false,
  statusLabel = 'Thinking...',
  errorNotice = '',
}) {
  const safeUrl = getTrustedQuasarUrl(quasarUrl);
  const starters = getQuasarStarterQuestions(report);

  return `
    <div class="quasar-popup-head">
      <div class="quasar-popup-title-wrap">
        <span class="quasar-live-dot" aria-hidden="true"></span>
        <div>
          <h2 id="quasar-popup-title" class="quasar-popup-title">Quasar AI</h2>
          <p class="quasar-popup-sub">Quick Q&amp;A Assistant</p>
        </div>
      </div>

      <div class="quasar-popup-head-actions">
        <button
          type="button"
          id="quasar-reset-btn"
          class="quasar-reset-btn"
          title="Clear chat and start a fresh Quasar session"
          ${isLoading || (messages.length === 0 && !errorNotice) ? 'disabled' : ''}
        >Reset</button>
        ${safeUrl ? `
          <a
            href="${escapeHtml(safeUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="quasar-live-btn"
            title="Open full Live Quasar AI in a new tab"
          >Live Quasar ↗</a>
        ` : ''}
        <button type="button" id="close-quasar-popup" class="quasar-popup-close" aria-label="Close Quasar AI popup">&times;</button>
      </div>
    </div>

    <div id="quasar-popup-messages" class="quasar-popup-messages" aria-live="polite">
      ${messages.length === 0 ? `
        <div class="quasar-welcome-box">
          <p class="quasar-welcome-text">
            Ask a quick question right here—or click <strong>Live Quasar ↗</strong> for full features, voice, files, and detailed mode.
          </p>
          <div class="quasar-starter-chips">
            ${starters.map((q) => `
              <button
                type="button"
                class="quasar-starter-btn"
                data-quasar-starter="${escapeHtml(q)}"
                ${isLoading ? 'disabled' : ''}
              >${escapeHtml(q)}</button>
            `).join('')}
          </div>
        </div>
      ` : messages.map((msg) => `
        <article class="quasar-msg ${msg.role === 'user' ? 'is-user' : 'is-assistant'}">
          <span class="quasar-msg-role">${msg.role === 'user' ? 'You' : 'Quasar AI'}</span>
          <p class="quasar-msg-text">${msg.content ? escapeHtml(msg.content) : escapeHtml(statusLabel)}</p>
        </article>
      `).join('')}

      ${errorNotice ? `
        <div class="quasar-error-note" role="alert">
          <span>${escapeHtml(errorNotice)}</span>
        </div>
      ` : ''}
    </div>

    <div class="quasar-popup-foot">
      ${hasContext ? `
        <label class="quasar-context-toggle">
          <input type="checkbox" id="quasar-context-checkbox" ${includeContext ? 'checked' : ''} ${isLoading ? 'disabled' : ''}>
          <span>Include my active Apsidal skills &amp; orbit</span>
        </label>
      ` : ''}

      <form id="quasar-popup-form" class="quasar-popup-form">
        <label for="quasar-popup-input" class="sr-only">Ask Quasar AI a quick question</label>
        <input
          type="text"
          id="quasar-popup-input"
          class="wizard-text-input quasar-popup-input"
          placeholder="Ask any doubt..."
          maxlength="600"
          ${isLoading ? 'disabled' : ''}
        >
        <button type="submit" id="quasar-popup-send-btn" class="btn-primary btn-xs" ${isLoading ? 'disabled' : ''}>
          ${isLoading ? '...' : 'Ask'}
        </button>
      </form>

      ${safeUrl ? `
        <div class="quasar-popup-footer-bar">
          <span>Need detailed mode, voice, or chat logs?</span>
          <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="quasar-footer-live-link">Open Live Quasar ↗</a>
        </div>
      ` : ''}
    </div>
  `;
}

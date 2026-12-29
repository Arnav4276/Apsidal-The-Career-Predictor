function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderSavedOrbitsDrawerContent(savedOrbits = [], confirmDeleteId = null) {
  const listHtml =
    savedOrbits.length === 0
      ? `
        <div class="results-state">
          <p class="results-state-title">No saved orbits yet</p>
          <p class="results-state-body">Run a calculation in the 5-step Predictor Wizard and click Save Orbit to store full snapshots locally across sessions.</p>
        </div>
      `
      : savedOrbits
          .map((snap) => {
            const top = snap.predictions && snap.predictions[0];
            const dateStr = new Date(snap.savedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            const overall = snap.overallScore ?? (top ? Math.round(top.match_percentage) : null);
            const comfort = snap.comfortFit ?? top?.comfort_fit;
            const hiring = snap.hiringProbability ?? top?.hiring_probability;
            const engineLabel = snap.engineLabel || 'Offline Scoring Engine';
            const isConfirmingDelete = confirmDeleteId === snap.id;

            return `
              <article class="saved-orbit-card">
                <div class="saved-orbit-head">
                  <div>
                    <p class="saved-orbit-date tabular-nums">${escapeHtml(dateStr)} · ${snap.skills.length} skills · ${escapeHtml(engineLabel)}</p>
                    <h3 class="saved-orbit-role">${top ? escapeHtml(top.job_title) : 'Custom Skill Vector'}</h3>
                  </div>
                  ${overall !== null ? `<span class="saved-orbit-score tabular-nums">${overall}%</span>` : ''}
                </div>

                ${(typeof comfort === 'number' && typeof hiring === 'number') ? `
                  <div class="saved-orbit-metrics tabular-nums">
                    <span class="signal-emerald">Comfort ${comfort}%</span>
                    <span class="signal-cyan">Hiring ${hiring}%</span>
                  </div>
                ` : ''}

                <p class="saved-orbit-skills">${snap.skills.slice(0, 6).map((s) => escapeHtml(s)).join(' · ')}${snap.skills.length > 6 ? ` · +${snap.skills.length - 6} more` : ''}</p>
                <div class="saved-orbit-actions">
                  ${isConfirmingDelete ? `
                    <span class="inline-confirm-note">Remove this snapshot?</span>
                    <button type="button" class="btn-danger-sm" data-confirm-delete-orbit="${escapeHtml(snap.id)}">Confirm Delete</button>
                    <button type="button" class="btn-ghost btn-xs" data-cancel-delete-orbit>Cancel</button>
                  ` : `
                    <button type="button" class="btn-secondary btn-xs" data-reopen-orbit="${escapeHtml(snap.id)}">Reopen Report</button>
                    <button type="button" class="btn-ghost btn-xs" data-rerun-orbit="${escapeHtml(snap.id)}">Load Inputs &amp; Re-run</button>
                    <button type="button" class="btn-ghost btn-xs" data-delete-orbit="${escapeHtml(snap.id)}" aria-label="Delete saved orbit ${escapeHtml(top ? top.job_title : 'snapshot')}">Delete</button>
                  `}
                </div>
              </article>
            `;
          })
          .join('');

  return `
    <div class="drawer-header">
      <div>
        <p class="drawer-kicker">Local Orbit Snapshots</p>
        <h2 id="saved-orbits-title" class="drawer-title">Saved Orbits (${savedOrbits.length})</h2>
      </div>
      <button type="button" id="close-saved-drawer" class="drawer-close-btn" aria-label="Close saved orbits drawer">&times;</button>
    </div>
    <div class="drawer-body">
      ${listHtml}
    </div>
  `;
}

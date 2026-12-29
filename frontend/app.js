import { renderApsidalLogo, getApsidalFaviconDataUri } from './components/ApsidalLogo.js';
import { mountOrbitalCanvas } from './components/OrbitalCanvas.js';
import { renderHeroTelemetryPreview } from './components/HeroTelemetryPreview.js';
import { renderWhyApsidal } from './components/WhyApsidal.js';
import {
  renderCareerAtlasControls,
  renderCareerAtlasGrid,
  renderCareerDetailDrawer,
} from './components/CareerAtlas.js';
import {
  renderPredictorWizard,
  renderWizardSkillsMatrix,
  renderWizardSelectedTray,
} from './components/PredictorWizard.js';
import { renderTransitionTelemetry, renderResultsDashboard } from './components/ResultsDashboard.js';
import { renderAdvisorDrawer } from './components/AdvisorDrawer.js';
import {
  renderQuasarPopup,
  buildQuasarContextSnippet,
} from './components/QuasarDrawer.js';
import { renderSavedOrbitsDrawerContent } from './components/SavedOrbits.js';
import { fetchAdvisorStatus, askApsidalAdvisor } from './services/advisorService.js';
import { askQuasarPopup } from './services/quasarService.js';
import { storageService } from './services/storageService.js';
import { CLIENT_API_CONFIG } from './config/apiConfig.js';
import { CAREERS, HOW_IT_WORKS_STEPS, WHY_APSIDAL_NODES } from './data/careers.js';
import { filterCareers, formatSalaryRange, evaluateBenchmarkFit } from './utils/atlasFilter.js';
import { mergeAndSortSkills, computeOrbitalEccentricity } from './utils/skills.js';
import {
  BIPOLAR_SLIDERS,
  SAMPLE_WIZARD_PROFILES,
  createDefaultWizardDraft,
  sanitizeWizardDraft,
  nextProficiency,
  describeSliderValue,
} from './utils/wizardModel.js';
import { TRANSITION_MESSAGES, buildApsidalReport } from './utils/reportModel.js';

// Fallback baseline skill catalog (merged with dataset/raw_skills.csv via /api/skills)
const FALLBACK_SKILLS = [
  'Python', 'SQL', 'Machine Learning', 'Deep Learning', 'Statistics', 'Math', 'Java', 'Node.js',
  'APIs', 'AWS', 'Azure', 'Docker', 'JavaScript', 'HTML', 'CSS', 'React', 'UI/UX', 'Networking',
  'Linux', 'Kubernetes', 'Data Modeling', 'Oracle', 'MongoDB', 'Backup', 'Security', 'PyTorch',
  'TensorFlow', 'Scikit-learn', 'MLOps', 'Data Cleaning', 'NLP', 'Computer Vision', 'Model Deployment',
  'OpenCV', 'CNNs', 'Image Processing', 'CUDA', 'ETL', 'Spark', 'Airflow', 'Data Warehousing',
  'CI/CD', 'MLflow', 'Monitoring', 'Power BI', 'Tableau', 'Dashboards', 'Excel', 'Informatica',
  'Talend', 'Data Integration', 'Data Pipelines', 'dbt', 'Warehousing', 'BI', 'Strategy', 'Roadmapping',
  'Stakeholder Management', 'Agile', 'Customer Research', 'Analytics', 'Testing', 'Manual Testing',
  'Bug Tracking', 'Selenium', 'Test Cases', 'Quality Assurance', 'Playwright', 'Cypress', 'API Testing',
  'Cloud Security', 'SIEM', 'Incident Response', 'Threat Analysis', 'Forensics', 'Cisco', 'Routing',
  'Switching', 'Firewalls', 'Troubleshooting', 'Windows', 'Active Directory', 'Scripting',
  'Systems Monitoring', 'Virtualization', 'Automation', 'Incident Management', 'Reliability',
  'Cloud Platforms', 'Infrastructure as Code', 'Terraform', 'REST APIs', 'Mobile UI', 'Swift', 'Kotlin',
  'React Native', 'Flutter', 'UIKit', 'SwiftUI', 'Xcode', 'Core Data', 'App Store', 'Android SDK',
  'Jetpack', 'MVVM', 'Firebase', 'Gradle', 'C', 'C++', 'Microcontrollers', 'RTOS',
  'Embedded Linux', 'Hardware', 'ROS', 'Sensors', 'Control Systems', 'Unity', 'Unreal Engine',
  'Graphics', 'Game Physics', 'Optimization', 'OpenXR', '3D Graphics', 'Spatial Computing',
  'Figma', 'User Research', 'Wireframing', 'Prototyping', 'Interaction Design', 'Design Systems',
  'UX', 'UI', 'User Flows', 'Accessibility', 'Research', 'Experiment Design', 'Literature Review',
  'Analysis', 'Prompt Design', 'LLMs', 'Transformers', 'Text Processing', 'Language Models',
  'Object Detection', 'Segmentation', 'Papers', 'Hadoop', 'Kafka', 'Scala', 'Distributed Systems',
  'Visualization', 'Reporting', 'Simulation', 'Forecasting', 'ERP', 'Financial Modeling',
  'Risk Modeling', 'Finance', 'Compliance', 'Credit Risk', 'Banking', 'Fraud Detection',
  'Investigations', 'HRIS', 'Workforce Planning', 'SEO', 'Google Analytics', 'Campaigns',
  'Keyword Research', 'Content Strategy', 'SEM', 'Marketing Strategy', 'A/B Testing', 'CRM',
  'Copywriting', 'CMS', 'Documentation', 'API Docs', 'Markdown', 'Editing', 'Technical Research',
  'Learning Design', 'eLearning', 'Storyboarding', 'LMS', 'Multimedia', 'Planning', 'Leadership',
  'Budgeting', 'Stakeholder Communication', 'Program Delivery', 'Risk Management', 'Governance',
  'Team Leadership', 'Facilitation', 'Coaching', 'Jira', 'Ceremonies', 'Process Mapping',
  'Architecture', 'Enterprise Design', 'Middleware', 'Microservices', 'Message Queues',
  'Enterprise Systems', 'REST', 'GraphQL', 'API Design', 'Observability', 'Event Processing',
  'Metadata', 'Policies', 'Stewardship', 'GDPR', 'Data Governance', 'IAM', 'Threat Modeling',
  'OWASP', 'SOC Operations', 'Threat Detection', 'Logging', 'Burp Suite', 'Metasploit',
  'Network Testing', 'Web Security', 'Threat Intelligence', 'Malware Analysis', 'Hunting', 'Containment',
  'Enterprise Strategy', 'Customer Engagement', 'Solution Selling', 'Technical Sales', 'Customer Support',
  'Product Knowledge', 'Ticketing', 'Snowflake', 'BigQuery', 'Redshift', 'Search Algorithms',
  'Elasticsearch', 'Solr', 'Ranking', 'Data Processing', 'Personalization', 'Dialog Systems',
  'Speech', 'Telephony', 'ASR', 'TTS', 'Audio DSP', 'Speech Models', 'Solidity', 'Ethereum',
  'Smart Contracts', 'Web3', 'Cryptography', 'Blockchain', 'DevOps', 'AIOps', 'Healthcare Data',
  'HIPAA', 'Interoperability', 'GIS', 'Spatial Analysis', 'Mapping', 'Remote Sensing', 'Biology',
  'Genomics', 'Algorithms', 'Compilers', 'Parsing', 'LLVM', 'Systems Programming', 'Multithreading',
  'Memory Safety', 'CLI Tools', 'Go', 'Rust', 'Concurrency', 'JVM', 'Coroutines', 'D3.js',
  'Plotly', 'Storytelling', 'Ontology', 'Semantic Web', 'Rule Systems', 'Graph Databases',
  'Responsible AI', 'Fairness', 'Bias Detection', 'Policy', 'Evaluation', 'Vector DBs',
  'Embeddings', 'Search', 'Product Strategy', 'Roadmaps', 'Data Platforms', 'Pre-sales',
  'Technical Design', 'Customer Communication',
];

const initialDraft = storageService.getWizardDraftSync(sanitizeWizardDraft, createDefaultWizardDraft);

const state = {
  allSkills: mergeAndSortSkills(FALLBACK_SKILLS, Object.keys(initialDraft.skillProficiencies || {})),
  wizardDraft: initialDraft,
  wizardSkillSearch: '',
  wizardSkillCategory: 'All',
  confirmResetDraft: false,
  totalRoles: 133,
  predictions: [],
  isLoading: false,
  errorMessage: '',
  currency: storageService.getCurrencySync(),
  activePersonaId: 'builder',
  activeWhyNodeId: 'axis',
  activeHowStep: '01',
  atlasQuery: '',
  atlasDomain: 'All Domains',
  atlasQuickFilters: new Set(),
  openCareerId: null,
  pinnedBenchmarkId: initialDraft.targetRoleId || null,
  savedOrbits: storageService.getSavedOrbitsSync(),
  confirmDeleteOrbitId: null,
  activeDrawer: null,
  lastSavedToast: false,
  isTransitioning: false,
  transitionStep: 0,
  engineLabel: 'Offline Scoring Engine',
  advisorAvailable: false,
  aiInsightSummary: '',
  report: null,
  selectedReportRole: null,
  compareTitles: [],
  simState: {
    learnedMissingSkills: [],
    addInternshipOrProject: false,
    weeklyHours: initialDraft.weeklyHours || 14,
    relocationOpenness: initialDraft.relocation || 'Open Within Country',
  },
  advisorMessages: [],
  advisorLoading: false,
  advisorError: '',
  quasarOpen: false,
  quasarMessages: [],
  quasarLoading: false,
  quasarStatusLabel: 'Thinking...',
  quasarError: '',
  quasarIncludeContext: true,
  quasarSessionId: `apsidal-${Math.random().toString(36).slice(2, 10)}`,
};

let toastTimer = null;

function showToast(message, tone = 'info') {
  const host = document.getElementById('toast-host');
  if (!host || !message) return;

  const toast = document.createElement('div');
  toast.className = `apsidal-toast is-${tone}`;
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  host.replaceChildren(toast);

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => {
      if (host.contains(toast)) host.removeChild(toast);
    }, 220);
  }, 3200);
}

function getSelectedSkillsList() {
  return Object.keys(state.wizardDraft.skillProficiencies || {});
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function initBranding() {
  const faviconEl = document.getElementById('app-favicon');
  if (faviconEl) {
    faviconEl.setAttribute('type', 'image/png');
    faviconEl.setAttribute('href', getApsidalFaviconDataUri());
  }

  const headerBrand = document.getElementById('header-brand');
  if (headerBrand) {
    headerBrand.innerHTML = renderApsidalLogo({ variant: 'horizontal', size: 34 });
  }

  const footerBrand = document.getElementById('footer-brand');
  if (footerBrand) {
    footerBrand.innerHTML = renderApsidalLogo({ variant: 'horizontal', size: 26 });
  }
}

function renderHeroPreview() {
  const host = document.getElementById('hero-telemetry-preview');
  if (!host) return;
  host.innerHTML = renderHeroTelemetryPreview({
    activePersonaId: state.activePersonaId,
    currency: state.currency,
  });
}

function updateHeroCalibrationStrip() {
  const topMatch = state.predictions[0] || null;
  const selectedCount = getSelectedSkillsList().length;
  const metrics = computeOrbitalEccentricity(
    selectedCount,
    topMatch ? topMatch.match_percentage : 0
  );

  const velocityEl = document.getElementById('telemetry-velocity');
  const alignmentEl = document.getElementById('telemetry-alignment');
  const rolesEl = document.getElementById('telemetry-roles');
  if (velocityEl) velocityEl.textContent = `${metrics.periapsisSpeed} km/s`;
  if (alignmentEl) {
    alignmentEl.textContent =
      metrics.apoapsisAlignment === '0.0' || metrics.apoapsisAlignment === '--'
        ? metrics.apoapsisAlignment
        : `${metrics.apoapsisAlignment}%`;
  }
  if (rolesEl) rolesEl.textContent = String(state.totalRoles);
}

function renderWhySection() {
  const host = document.getElementById('why-apsidal-host');
  if (!host) return;
  host.innerHTML = renderWhyApsidal(state.activeWhyNodeId);
}

function updateWhyNodeSelection(nodeId) {
  if (!nodeId || nodeId === state.activeWhyNodeId) return;
  const activeNode = WHY_APSIDAL_NODES.find((n) => n.id === nodeId);
  if (!activeNode) return;
  state.activeWhyNodeId = nodeId;

  const host = document.getElementById('why-apsidal-host');
  if (!host) return;

  host.querySelectorAll('[data-why-node]').forEach((btn) => {
    const isMatch = btn.getAttribute('data-why-node') === nodeId;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
  });

  const detailPanel = host.querySelector('.why-detail-panel');
  if (detailPanel) {
    detailPanel.innerHTML = `
      <p class="why-detail-tag">${escapeHtml(activeNode.tag)}</p>
      <h3 class="why-detail-title">${escapeHtml(activeNode.label)} — ${escapeHtml(activeNode.title)}</h3>
      <p class="why-detail-body">${escapeHtml(activeNode.summary)}</p>
      <div class="why-detail-signals">
        ${activeNode.signals.map((sig) => `<span class="why-signal-item">${escapeHtml(sig)}</span>`).join('<span class="meta-sep" aria-hidden="true">·</span>')}
      </div>
    `;
  }
}

function renderHowItWorksSection() {
  const host = document.getElementById('how-it-works-host');
  if (!host) return;

  const activeStep = HOW_IT_WORKS_STEPS.find((s) => s.num === state.activeHowStep) || HOW_IT_WORKS_STEPS[0];

  host.innerHTML = `
    <div class="how-steps-track" role="tablist" aria-label="Telemetry calculation steps">
      <div class="how-connector-line" aria-hidden="true">
        <div class="how-connector-fill" style="width: ${((Number(activeStep.num) - 1) / (HOW_IT_WORKS_STEPS.length - 1)) * 100}%"></div>
      </div>

      ${HOW_IT_WORKS_STEPS.map((step) => {
        const isActive = step.num === activeStep.num;
        return `
          <button
            type="button"
            role="tab"
            class="how-step-card ${isActive ? 'is-active' : ''}"
            data-how-step="${escapeHtml(step.num)}"
            aria-selected="${isActive ? 'true' : 'false'}"
          >
            <span class="how-step-num tabular-nums">${escapeHtml(step.num)}</span>
            <span class="how-step-title">${escapeHtml(step.title)}</span>
            <span class="how-step-summary">${escapeHtml(step.summary)}</span>
          </button>
        `;
      }).join('')}
    </div>

    <div class="how-step-readout" aria-live="polite">
      <span class="how-readout-tag tabular-nums">Stage ${escapeHtml(activeStep.num)} · ${escapeHtml(activeStep.title)}</span>
      <p class="how-readout-detail">${escapeHtml(activeStep.detail)}</p>
    </div>
  `;
}

function renderAtlasControls() {
  const controlsHost = document.getElementById('career-atlas-controls');
  if (!controlsHost) return;

  const matched = filterCareers(CAREERS, {
    query: state.atlasQuery,
    domain: state.atlasDomain,
    quickFilters: Array.from(state.atlasQuickFilters),
  });

  controlsHost.innerHTML = renderCareerAtlasControls({
    query: state.atlasQuery,
    domain: state.atlasDomain,
    quickFilters: Array.from(state.atlasQuickFilters),
    currency: state.currency,
    filteredCount: matched.length,
  });
}

function renderAtlasGridOnly() {
  const gridHost = document.getElementById('career-atlas-grid');
  if (!gridHost) return;

  const matched = filterCareers(CAREERS, {
    query: state.atlasQuery,
    domain: state.atlasDomain,
    quickFilters: Array.from(state.atlasQuickFilters),
  });

  const countEl = document.querySelector('#career-atlas-controls .atlas-count');
  if (countEl) {
    countEl.textContent = `${matched.length} of ${CAREERS.length} roles`;
  }

  gridHost.innerHTML = renderCareerAtlasGrid({
    query: state.atlasQuery,
    domain: state.atlasDomain,
    quickFilters: Array.from(state.atlasQuickFilters),
    currency: state.currency,
  });
}

function renderPinnedBenchmark() {
  const host = document.getElementById('pinned-benchmark-host');
  if (!host) return;

  if (!state.pinnedBenchmarkId) {
    host.classList.add('is-hidden');
    host.innerHTML = '';
    return;
  }

  const career = CAREERS.find((c) => c.id === state.pinnedBenchmarkId);
  if (!career) {
    host.classList.add('is-hidden');
    host.innerHTML = '';
    return;
  }

  const fit = evaluateBenchmarkFit(career, getSelectedSkillsList());
  const salary = formatSalaryRange(career, state.currency, 'entryToMid');
  const scoreTone =
    fit.readinessPct >= 65 ? 'signal-emerald' : fit.readinessPct >= 30 ? 'signal-amber' : 'signal-rose';

  host.classList.remove('is-hidden');
  host.innerHTML = `
    <div class="benchmark-banner">
      <div class="benchmark-top">
        <div>
          <p class="benchmark-kicker">Pinned Career Atlas Benchmark <span class="meta-sep" aria-hidden="true">·</span> ${escapeHtml(career.domain)}</p>
          <h3 class="benchmark-title">${escapeHtml(career.title)} <span class="benchmark-salary tabular-nums">(${escapeHtml(salary)})</span></h3>
        </div>
        <div class="benchmark-actions">
          <div class="benchmark-score-wrap">
            <span class="benchmark-score ${scoreTone} tabular-nums">${fit.readinessPct.toFixed(0)}%</span>
            <span class="benchmark-score-label">Stack Coverage</span>
          </div>
          <button type="button" id="clear-benchmark-btn" class="btn-ghost btn-xs">Clear Benchmark</button>
        </div>
      </div>

      <div class="benchmark-details">
        <div class="benchmark-col">
          <span class="benchmark-col-label">Matched Core (${fit.matchedCore.length}/${career.coreSkills.length})</span>
          <span class="benchmark-col-val signal-emerald">
            ${fit.matchedCore.length > 0 ? fit.matchedCore.map((s) => escapeHtml(s)).join(' · ') : 'Add core skills in Step 2 to measure overlap'}
          </span>
        </div>
        <div class="benchmark-col">
          <span class="benchmark-col-label">Missing Core Delta</span>
          <span class="benchmark-col-val signal-amber">
            ${fit.missingCore.length > 0 ? fit.missingCore.map((s) => escapeHtml(s)).join(' · ') : 'All core benchmark skills matched'}
          </span>
        </div>
      </div>
    </div>
  `;
}

function renderWizard() {
  const host = document.getElementById('predictor-wizard-host');
  if (!host) return;
  host.innerHTML = renderPredictorWizard({
    draft: state.wizardDraft,
    currency: state.currency,
    allSkills: state.allSkills,
    skillSearch: state.wizardSkillSearch,
    skillCategory: state.wizardSkillCategory,
    isLoading: state.isLoading,
    errorMessage: state.errorMessage,
    confirmReset: state.confirmResetDraft,
  });
}

function refreshWizardStep2SkillViews() {
  const matrixEl = document.getElementById('wizard-skills-matrix');
  if (matrixEl) {
    matrixEl.innerHTML = renderWizardSkillsMatrix({
      allSkills: state.allSkills,
      skillProficiencies: state.wizardDraft.skillProficiencies,
      skillSearch: state.wizardSkillSearch,
      skillCategory: state.wizardSkillCategory,
    });
  }
  const trayEl = document.getElementById('wizard-selected-tray');
  if (trayEl) {
    trayEl.innerHTML = renderWizardSelectedTray(state.wizardDraft.skillProficiencies);
  }
  const countEl = document.getElementById('wizard-selected-count');
  if (countEl) {
    countEl.textContent = String(getSelectedSkillsList().length);
  }
}

function commitWizardDraft({ reRender = true } = {}) {
  storageService.saveWizardDraft(state.wizardDraft);
  if (reRender) {
    renderWizard();
  }
  renderPinnedBenchmark();
  updateHeroCalibrationStrip();
}

function updateSavedOrbitsCounters() {
  const count = state.savedOrbits.length;
  const headerBadge = document.getElementById('saved-orbits-count');
  if (headerBadge) {
    headerBadge.textContent = String(count);
    headerBadge.classList.toggle('is-hidden', count === 0);
  }
  const mobileCount = document.getElementById('mobile-saved-orbits-count');
  if (mobileCount) {
    mobileCount.textContent = String(count);
  }
}

function renderSavedOrbitsDrawer() {
  const drawer = document.getElementById('saved-orbits-drawer');
  if (!drawer) return;
  drawer.innerHTML = renderSavedOrbitsDrawerContent(state.savedOrbits, state.confirmDeleteOrbitId);
}

function renderAdvisorPanel() {
  const drawer = document.getElementById('advisor-drawer');
  if (!drawer) return;
  drawer.innerHTML = renderAdvisorDrawer({
    report: state.report,
    advisorAvailable: state.advisorAvailable,
    messages: state.advisorMessages,
    isLoading: state.advisorLoading,
    errorNotice: state.advisorError,
  });
}

function renderQuasarPopupPanel() {
  const popup = document.getElementById('quasar-popup');
  if (!popup) return;
  const hasContext = Boolean(state.report || getSelectedSkillsList().length > 0);
  popup.innerHTML = renderQuasarPopup({
    quasarUrl: CLIENT_API_CONFIG.quasarAiUrl,
    report: state.report,
    hasContext,
    includeContext: state.quasarIncludeContext,
    messages: state.quasarMessages,
    isLoading: state.quasarLoading,
    statusLabel: state.quasarStatusLabel,
    errorNotice: state.quasarError,
  });
  const list = document.getElementById('quasar-popup-messages');
  if (list) list.scrollTop = list.scrollHeight;
}

function openQuasarPopup() {
  closeAllDrawers();
  const popup = document.getElementById('quasar-popup');
  const fab = document.getElementById('quasar-fab-btn');
  if (!popup) return;
  state.quasarOpen = true;
  renderQuasarPopupPanel();
  popup.classList.remove('is-hidden');
  if (fab) fab.setAttribute('aria-expanded', 'true');
  document.getElementById('quasar-popup-input')?.focus({ preventScroll: true });
}

function closeQuasarPopup() {
  const popup = document.getElementById('quasar-popup');
  const fab = document.getElementById('quasar-fab-btn');
  if (popup) popup.classList.add('is-hidden');
  if (fab) fab.setAttribute('aria-expanded', 'false');
  state.quasarOpen = false;
}

function openDrawer(type, careerId = null) {
  closeQuasarPopup();
  const backdrop = document.getElementById('drawer-backdrop');
  const careerDrawer = document.getElementById('career-drawer');
  const savedDrawer = document.getElementById('saved-orbits-drawer');
  const advisorDrawer = document.getElementById('advisor-drawer');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileBtn = document.getElementById('mobile-menu-btn');

  [careerDrawer, savedDrawer, advisorDrawer, mobileDrawer].forEach(
    (el) => el && el.classList.add('is-hidden')
  );
  if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');

  state.activeDrawer = type;
  if (backdrop) backdrop.classList.remove('is-hidden');
  document.body.classList.add('drawer-open');

  if (type === 'career' && careerDrawer) {
    state.openCareerId = careerId;
    const career = CAREERS.find((c) => c.id === careerId);
    careerDrawer.innerHTML = renderCareerDetailDrawer(career, state.currency);
    careerDrawer.classList.remove('is-hidden');
    careerDrawer.focus({ preventScroll: true });
  } else if (type === 'saved' && savedDrawer) {
    renderSavedOrbitsDrawer();
    savedDrawer.classList.remove('is-hidden');
    savedDrawer.focus({ preventScroll: true });
  } else if (type === 'advisor' && advisorDrawer) {
    renderAdvisorPanel();
    advisorDrawer.classList.remove('is-hidden');
    advisorDrawer.focus({ preventScroll: true });
  } else if (type === 'mobile' && mobileDrawer) {
    mobileDrawer.classList.remove('is-hidden');
    if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'true');
    mobileDrawer.focus({ preventScroll: true });
  }
}

function closeAllDrawers() {
  const backdrop = document.getElementById('drawer-backdrop');
  const careerDrawer = document.getElementById('career-drawer');
  const savedDrawer = document.getElementById('saved-orbits-drawer');
  const advisorDrawer = document.getElementById('advisor-drawer');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileBtn = document.getElementById('mobile-menu-btn');

  [careerDrawer, savedDrawer, advisorDrawer, mobileDrawer].forEach(
    (el) => el && el.classList.add('is-hidden')
  );
  if (backdrop) backdrop.classList.add('is-hidden');
  if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('drawer-open');
  state.activeDrawer = null;
}

function rebuildReportFromState() {
  if (!Array.isArray(state.predictions) || state.predictions.length === 0) {
    state.report = null;
    return;
  }
  state.report = buildApsidalReport(state.predictions, state.wizardDraft, {
    currency: state.currency,
    engineLabel: state.engineLabel,
    advisorAvailable: state.advisorAvailable,
    pinnedBenchmarkId: state.pinnedBenchmarkId,
    aiInsightSummary: state.aiInsightSummary,
  });

  if (state.report) {
    const exists = state.report.roles.some((r) => r.jobTitle === state.selectedReportRole);
    if (!exists) {
      state.selectedReportRole = state.report.recommendedOrbit.jobTitle;
    }
    if (!Array.isArray(state.compareTitles) || state.compareTitles.length < 2) {
      state.compareTitles = state.report.roles.slice(0, Math.min(3, state.report.roles.length)).map((r) => r.jobTitle);
    }
  }
}

function renderApsidalReportSection() {
  const host = document.getElementById('apsidal-report-host');
  if (!host) return;

  if (state.isTransitioning) {
    host.classList.remove('is-hidden');
    host.innerHTML = renderTransitionTelemetry(state.transitionStep, state.totalRoles);
    return;
  }

  if (!state.report) {
    host.classList.add('is-hidden');
    host.innerHTML = '';
    return;
  }

  host.classList.remove('is-hidden');
  host.innerHTML = renderResultsDashboard({
    report: state.report,
    selectedRoleTitle: state.selectedReportRole,
    compareTitles: state.compareTitles,
    simState: state.simState,
    isSavedToast: state.lastSavedToast,
    currency: state.currency,
  });
}

function setCurrency(nextCurrency) {
  if (nextCurrency !== 'INR' && nextCurrency !== 'USD') return;
  state.currency = nextCurrency;
  storageService.saveCurrency(nextCurrency);

  renderHeroPreview();
  renderAtlasControls();
  renderAtlasGridOnly();
  renderPinnedBenchmark();
  renderWizard();
  rebuildReportFromState();
  renderApsidalReportSection();

  if (state.activeDrawer === 'career' && state.openCareerId) {
    const careerDrawer = document.getElementById('career-drawer');
    const career = CAREERS.find((c) => c.id === state.openCareerId);
    if (careerDrawer && career) {
      careerDrawer.innerHTML = renderCareerDetailDrawer(career, state.currency);
    }
  } else if (state.activeDrawer === 'advisor') {
    renderAdvisorPanel();
  }
}

function renderResults() {
  const container = document.getElementById('results-container');
  const statusEl = document.getElementById('results-status');
  const saveBtn = document.getElementById('save-orbit-btn');
  if (!container) return;

  if (saveBtn) {
    saveBtn.disabled = state.predictions.length === 0 || state.isLoading;
    saveBtn.textContent = state.lastSavedToast ? 'Saved ✓' : 'Save Orbit';
  }

  if (state.isLoading) {
    if (statusEl) statusEl.textContent = 'Computing dual-axis';
    container.innerHTML = `
      <div class="results-state" aria-live="polite">
        <p class="results-state-title">Calculating orbital alignment</p>
        <p class="results-state-body">Scoring your proficiency-weighted stack, proof of work, work-style sliders, and constraints across ${state.totalRoles} role definitions.</p>
      </div>
    `;
    return;
  }

  if (state.predictions.length === 0) {
    if (statusEl) statusEl.textContent = 'Awaiting trajectory';
    container.innerHTML = `
      <div class="results-state">
        <p class="results-state-title">Complete the 5-step trajectory wizard</p>
        <p class="results-state-body">Step through your foundation, skills &amp; proof of work, work-style sliders, constraints, and dealbreakers—or load a sample profile to test immediately.</p>
      </div>
    `;
    return;
  }

  if (statusEl) statusEl.textContent = `Top ${Math.min(3, state.predictions.length)} of ${state.predictions.length} orbits`;
  container.innerHTML = '';

  state.predictions.slice(0, 3).forEach((job, index) => {
    const card = document.createElement('article');
    card.className = 'trajectory-card';

    const matchedText =
      job.matched_skills && job.matched_skills.length > 0
        ? job.matched_skills.map((s) => `<span class="skill-match-item">✓ ${escapeHtml(s)}</span>`).join(' <span class="meta-sep" aria-hidden="true">·</span> ')
        : '<span class="skill-none">No direct skill overlap with primary role terms.</span>';

    const missingList =
      job.missing_skills && job.missing_skills.length > 0
        ? job.missing_skills.map((s) => escapeHtml(s)).join(' · ')
        : 'Full coverage';

    const hasDualAxis = typeof job.comfort_fit === 'number' && typeof job.hiring_probability === 'number';
    const frictionHtml =
      Array.isArray(job.friction_notes) && job.friction_notes.length > 0
        ? `
          <div class="trajectory-detail-row">
            <dt>Friction Signal</dt>
            <dd class="signal-rose">${job.friction_notes.map((n) => escapeHtml(n)).join(' · ')}</dd>
          </div>
        `
        : '';

    card.innerHTML = `
      <div class="trajectory-card-header">
        <div>
          <div class="trajectory-rank">Orbit 0${index + 1}${job.readiness_gap ? ` <span class="meta-sep" aria-hidden="true">·</span> ${escapeHtml(job.readiness_gap)}` : ''}</div>
          <h3 class="trajectory-role">${escapeHtml(job.job_title)}</h3>
        </div>
        <div class="trajectory-score-block">
          <span class="trajectory-score tabular-nums">${Number(job.match_percentage).toFixed(1)}%</span>
          <span class="trajectory-score-label">Cosine Fit</span>
        </div>
      </div>

      ${hasDualAxis ? `
        <div class="dual-axis-strip">
          <div class="dual-axis-cell">
            <span class="dual-axis-val signal-emerald tabular-nums">${job.comfort_fit}%</span>
            <span class="dual-axis-lbl">Comfort Fit</span>
          </div>
          <div class="dual-axis-cell">
            <span class="dual-axis-val signal-cyan tabular-nums">${job.hiring_probability}%</span>
            <span class="dual-axis-lbl">Hiring Prob.</span>
          </div>
          <div class="dual-axis-cell">
            <span class="dual-axis-val signal-amber tabular-nums">${escapeHtml(job.readiness_gap || '--')}</span>
            <span class="dual-axis-lbl">Readiness Gap</span>
          </div>
        </div>
      ` : ''}

      <div class="trajectory-bar-track" aria-hidden="true">
        <div class="trajectory-bar-fill" style="width: ${Math.min(100, Math.max(0, job.match_percentage))}%"></div>
      </div>

      <dl class="trajectory-details">
        <div class="trajectory-detail-row">
          <dt>Required Vector</dt>
          <dd>${escapeHtml(job.required_skills)}</dd>
        </div>
        <div class="trajectory-detail-row">
          <dt>Matched at Periapsis</dt>
          <dd class="matched-inline">${matchedText}</dd>
        </div>
        <div class="trajectory-detail-row">
          <dt>Delta to Apoapsis</dt>
          <dd class="delta-inline">${missingList}</dd>
        </div>
        ${frictionHtml}
      </dl>
    `;

    container.appendChild(card);
  });

  if (state.report) {
    const jumpWrap = document.createElement('div');
    jumpWrap.className = 'results-report-cta';
    jumpWrap.innerHTML = `<button type="button" id="jump-full-report-btn" class="btn-secondary btn-full">Inspect Full Apsidal Report &amp; Simulator ↓</button>`;
    container.appendChild(jumpWrap);
  }
}

function saveCurrentOrbit() {
  const skills = getSelectedSkillsList();
  if (state.predictions.length === 0 || skills.length === 0) return;

  const topRec = state.report?.recommendedOrbit;
  const snapshot = {
    id: `orb-${Date.now()}`,
    savedAt: Date.now(),
    skills,
    skillProficiencies: { ...state.wizardDraft.skillProficiencies },
    wizardDraft: { ...state.wizardDraft },
    predictions: state.predictions.slice(0, 8),
    pinnedBenchmarkId: state.pinnedBenchmarkId,
    engineLabel: state.engineLabel,
    aiInsightSummary: state.aiInsightSummary,
    overallScore: topRec ? topRec.overallScore : null,
    comfortFit: topRec ? topRec.comfortFit : null,
    hiringProbability: topRec ? topRec.hiringProbability : null,
  };

  state.savedOrbits = [snapshot, ...state.savedOrbits].slice(0, 15);
  storageService.saveOrbitsList(state.savedOrbits);
  updateSavedOrbitsCounters();
  state.lastSavedToast = true;
  renderResults();
  renderApsidalReportSection();
  showToast('Saved orbit snapshot locally.', 'success');
}

function applySnapshotInputs(snap) {
  if (snap.wizardDraft) {
    state.wizardDraft = sanitizeWizardDraft(snap.wizardDraft);
  } else {
    const profMap = { ...(snap.skillProficiencies || {}) };
    if (Object.keys(profMap).length === 0 && Array.isArray(snap.skills)) {
      for (const s of snap.skills) profMap[s] = 'Intermediate';
    }
    state.wizardDraft = sanitizeWizardDraft({
      ...state.wizardDraft,
      skillProficiencies: profMap,
      targetRoleId: snap.pinnedBenchmarkId || '',
    });
  }

  state.allSkills = mergeAndSortSkills(state.allSkills, getSelectedSkillsList());
  state.pinnedBenchmarkId = snap.pinnedBenchmarkId || state.wizardDraft.targetRoleId || null;
  state.simState = {
    learnedMissingSkills: [],
    addInternshipOrProject: false,
    weeklyHours: state.wizardDraft.weeklyHours || 14,
    relocationOpenness: state.wizardDraft.relocation || 'Open Within Country',
  };
}

function reopenOrbitSnapshot(id) {
  const snap = state.savedOrbits.find((s) => s.id === id);
  if (!snap) return;

  applySnapshotInputs(snap);
  state.predictions = Array.isArray(snap.predictions) ? snap.predictions : [];
  state.engineLabel = snap.engineLabel || 'Offline Scoring Engine';
  state.aiInsightSummary = snap.aiInsightSummary || '';
  state.errorMessage = '';
  state.lastSavedToast = false;
  state.selectedReportRole = null;
  state.compareTitles = [];

  rebuildReportFromState();
  commitWizardDraft();
  renderResults();
  renderApsidalReportSection();
  closeAllDrawers();

  const reportHost = document.getElementById('apsidal-report-host');
  if (reportHost && !reportHost.classList.contains('is-hidden')) {
    reportHost.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function rerunOrbitSnapshot(id) {
  const snap = state.savedOrbits.find((s) => s.id === id);
  if (!snap) return;

  applySnapshotInputs(snap);
  state.wizardDraft.currentStep = 5;
  state.errorMessage = '';
  state.lastSavedToast = false;

  commitWizardDraft();
  closeAllDrawers();
  scrollToTrajectory();
  calculateTrajectory();
}

function deleteOrbitSnapshot(id) {
  state.savedOrbits = state.savedOrbits.filter((s) => s.id !== id);
  state.confirmDeleteOrbitId = null;
  storageService.saveOrbitsList(state.savedOrbits);
  updateSavedOrbitsCounters();
  renderSavedOrbitsDrawer();
  showToast('Saved orbit removed.', 'info');
}

function exportReportJson() {
  if (!state.report) return;
  const blob = new Blob([JSON.stringify(state.report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `apsidal-report-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast('Exported Apsidal Report JSON.', 'success');
}

async function calculateTrajectory() {
  const skills = getSelectedSkillsList();
  if (skills.length === 0) {
    state.errorMessage = 'Add at least one skill in Step 2 before running your trajectory prediction.';
    renderWizard();
    return;
  }

  state.errorMessage = '';
  state.isLoading = true;
  state.isTransitioning = true;
  state.transitionStep = 0;
  state.lastSavedToast = false;
  state.advisorMessages = [];
  state.advisorError = '';

  renderWizard();
  renderResults();
  renderApsidalReportSection();

  const reportHost = document.getElementById('apsidal-report-host');
  if (reportHost) {
    reportHost.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stepDelay = reducedMotion ? 20 : 420;

  const sequencePromise = (async () => {
    for (let i = 0; i < TRANSITION_MESSAGES.length; i++) {
      state.transitionStep = i;
      renderApsidalReportSection();
      await new Promise((resolve) => setTimeout(resolve, stepDelay));
    }
  })();

  const fetchPromise = (async () => {
    const response = await fetch(CLIENT_API_CONFIG.predictEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        skills,
        limit: 8,
        skillProficiencies: state.wizardDraft.skillProficiencies,
        wizardProfile: state.wizardDraft,
      }),
    });
    return response.json();
  })();

  try {
    const [, payload] = await Promise.all([sequencePromise, fetchPromise]);
    if (payload.status === 'success' && Array.isArray(payload.data)) {
      state.predictions = payload.data;
      state.engineLabel = payload.engine || 'Offline Scoring Engine';
      if (typeof payload.advisorAvailable === 'boolean') {
        state.advisorAvailable = payload.advisorAvailable;
      }
      state.aiInsightSummary = payload.aiInsightSummary || '';
      state.selectedReportRole = null;
      state.compareTitles = [];
      state.simState = {
        learnedMissingSkills: [],
        addInternshipOrProject: false,
        weeklyHours: state.wizardDraft.weeklyHours || 14,
        relocationOpenness: state.wizardDraft.relocation || 'Open Within Country',
      };
      rebuildReportFromState();
    } else {
      state.errorMessage = payload.message || 'Unable to compute trajectory from backend.';
    }
  } catch {
    state.errorMessage = 'Connection error while contacting the prediction engine.';
  } finally {
    state.isLoading = false;
    state.isTransitioning = false;
    renderWizard();
    renderResults();
    renderApsidalReportSection();
    updateHeroCalibrationStrip();
  }
}

async function loadSkillsCatalog() {
  try {
    const res = await fetch(CLIENT_API_CONFIG.skillsEndpoint);
    if (!res.ok) return;
    const payload = await res.json();
    if (payload.status === 'success' && Array.isArray(payload.skills)) {
      state.allSkills = mergeAndSortSkills(
        FALLBACK_SKILLS,
        payload.skills,
        getSelectedSkillsList()
      );
      if (typeof payload.totalRoles === 'number') {
        state.totalRoles = payload.totalRoles;
      }
      if (state.wizardDraft.currentStep === 2) {
        refreshWizardStep2SkillViews();
      }
      updateHeroCalibrationStrip();
    }
  } catch {
    // Fallback catalog remains active seamlessly
  }
}

function scrollToTrajectory() {
  const workspace = document.getElementById('trajectory');
  if (workspace) workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function addCustomSkillFromInput() {
  const input = document.getElementById('wizard-custom-skill-input');
  if (!input) return;
  const raw = input.value.trim();
  if (!raw) return;

  const existing = state.allSkills.find((s) => s.toLowerCase() === raw.toLowerCase());
  const canonical = existing || raw;
  state.allSkills = mergeAndSortSkills(state.allSkills, [canonical]);
  if (!state.wizardDraft.skillProficiencies[canonical]) {
    state.wizardDraft.skillProficiencies[canonical] = 'Beginner';
  }
  input.value = '';
  state.errorMessage = '';
  state.lastSavedToast = false;
  storageService.saveWizardDraft(state.wizardDraft);
  refreshWizardStep2SkillViews();
  renderPinnedBenchmark();
  updateHeroCalibrationStrip();
}

function bindEvents() {
  document.getElementById('save-orbit-btn')?.addEventListener('click', saveCurrentOrbit);
  document.getElementById('hero-cta-btn')?.addEventListener('click', scrollToTrajectory);
  document.getElementById('nav-cta-btn')?.addEventListener('click', scrollToTrajectory);

  // Header & Mobile drawer triggers
  document.getElementById('open-saved-orbits-btn')?.addEventListener('click', () => openDrawer('saved'));
  document.getElementById('open-quasar-nav-btn')?.addEventListener('click', () => openQuasarPopup());
  document.getElementById('quasar-fab-btn')?.addEventListener('click', () => {
    if (state.quasarOpen) closeQuasarPopup();
    else openQuasarPopup();
  });
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => openDrawer('mobile'));
  document.getElementById('close-mobile-drawer')?.addEventListener('click', closeAllDrawers);
  document.getElementById('drawer-backdrop')?.addEventListener('click', closeAllDrawers);

  document.getElementById('mobile-drawer')?.addEventListener('click', (event) => {
    const closeLink = event.target.closest('[data-mobile-close]');
    if (closeLink) {
      closeAllDrawers();
      return;
    }
    if (event.target.closest('#mobile-saved-orbits-btn')) {
      openDrawer('saved');
      return;
    }
    if (event.target.closest('#mobile-quasar-btn')) {
      openQuasarPopup();
      return;
    }
    if (event.target.closest('#mobile-launch-btn')) {
      closeAllDrawers();
      scrollToTrajectory();
    }
  });

  // Hero Telemetry Preview persona & currency toggles
  document.getElementById('hero-telemetry-preview')?.addEventListener('click', (event) => {
    const personaBtn = event.target.closest('[data-persona-id]');
    if (personaBtn) {
      state.activePersonaId = personaBtn.getAttribute('data-persona-id') || 'builder';
      renderHeroPreview();
      return;
    }
    const currencyBtn = event.target.closest('[data-currency-set]');
    if (currencyBtn) {
      setCurrency(currencyBtn.getAttribute('data-currency-set'));
    }
  });

  // Why Apsidal interactive diagram
  const whyHost = document.getElementById('why-apsidal-host');
  if (whyHost) {
    whyHost.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-why-node]');
      if (btn) updateWhyNodeSelection(btn.getAttribute('data-why-node'));
    });
    whyHost.addEventListener('mouseover', (event) => {
      const btn = event.target.closest('[data-why-node]');
      if (btn) updateWhyNodeSelection(btn.getAttribute('data-why-node'));
    });
  }

  // How It Works step selector
  document.getElementById('how-it-works-host')?.addEventListener('click', (event) => {
    const stepBtn = event.target.closest('[data-how-step]');
    if (!stepBtn) return;
    state.activeHowStep = stepBtn.getAttribute('data-how-step') || '01';
    renderHowItWorksSection();
  });

  // Career Atlas toolbar & filters
  const atlasControls = document.getElementById('career-atlas-controls');
  if (atlasControls) {
    atlasControls.addEventListener('input', (event) => {
      if (event.target && event.target.id === 'atlas-search-input') {
        state.atlasQuery = event.target.value;
        renderAtlasGridOnly();
      }
    });

    atlasControls.addEventListener('click', (event) => {
      const currencyBtn = event.target.closest('[data-currency-set]');
      if (currencyBtn) {
        setCurrency(currencyBtn.getAttribute('data-currency-set'));
        return;
      }

      const quickBtn = event.target.closest('[data-quick-filter]');
      if (quickBtn) {
        const key = quickBtn.getAttribute('data-quick-filter');
        if (state.atlasQuickFilters.has(key)) {
          state.atlasQuickFilters.delete(key);
        } else {
          state.atlasQuickFilters.add(key);
        }
        renderAtlasControls();
        renderAtlasGridOnly();
        return;
      }

      const domainBtn = event.target.closest('[data-atlas-domain]');
      if (domainBtn) {
        state.atlasDomain = domainBtn.getAttribute('data-atlas-domain') || 'All Domains';
        renderAtlasControls();
        renderAtlasGridOnly();
      }
    });
  }

  // Career Atlas grid card triggers & empty clear
  document.getElementById('career-atlas-grid')?.addEventListener('click', (event) => {
    const openBtn = event.target.closest('[data-open-career]');
    if (openBtn) {
      openDrawer('career', openBtn.getAttribute('data-open-career'));
      return;
    }

    if (event.target.closest('#atlas-clear-filters')) {
      state.atlasQuery = '';
      state.atlasDomain = 'All Domains';
      state.atlasQuickFilters.clear();
      renderAtlasControls();
      renderAtlasGridOnly();
    }
  });

  // Career Detail Slide-Over Drawer actions
  document.getElementById('career-drawer')?.addEventListener('click', (event) => {
    if (event.target.closest('#close-career-drawer')) {
      closeAllDrawers();
      return;
    }
    const fitBtn = event.target.closest('#drawer-test-fit-btn');
    if (fitBtn) {
      const careerId = fitBtn.getAttribute('data-benchmark-id');
      if (careerId) {
        state.pinnedBenchmarkId = careerId;
        state.wizardDraft.targetRoleId = careerId;
        commitWizardDraft();
        closeAllDrawers();
        scrollToTrajectory();
        if (getSelectedSkillsList().length > 0) {
          calculateTrajectory();
        }
      }
    }
  });

  // Pinned Benchmark clear action
  document.getElementById('pinned-benchmark-host')?.addEventListener('click', (event) => {
    if (event.target.closest('#clear-benchmark-btn')) {
      state.pinnedBenchmarkId = null;
      state.wizardDraft.targetRoleId = '';
      commitWizardDraft();
    }
  });

  // Saved Orbits Drawer actions
  document.getElementById('saved-orbits-drawer')?.addEventListener('click', (event) => {
    if (event.target.closest('#close-saved-drawer')) {
      state.confirmDeleteOrbitId = null;
      closeAllDrawers();
      return;
    }
    const reopenBtn = event.target.closest('[data-reopen-orbit]');
    if (reopenBtn) {
      state.confirmDeleteOrbitId = null;
      reopenOrbitSnapshot(reopenBtn.getAttribute('data-reopen-orbit'));
      return;
    }
    const rerunBtn = event.target.closest('[data-rerun-orbit]');
    if (rerunBtn) {
      state.confirmDeleteOrbitId = null;
      rerunOrbitSnapshot(rerunBtn.getAttribute('data-rerun-orbit'));
      return;
    }
    const deleteBtn = event.target.closest('[data-delete-orbit]');
    if (deleteBtn) {
      state.confirmDeleteOrbitId = deleteBtn.getAttribute('data-delete-orbit');
      renderSavedOrbitsDrawer();
      return;
    }
    const confirmDeleteBtn = event.target.closest('[data-confirm-delete-orbit]');
    if (confirmDeleteBtn) {
      deleteOrbitSnapshot(confirmDeleteBtn.getAttribute('data-confirm-delete-orbit'));
      return;
    }
    if (event.target.closest('[data-cancel-delete-orbit]')) {
      state.confirmDeleteOrbitId = null;
      renderSavedOrbitsDrawer();
    }
  });

  // Quick CTA inside Apoapsis Projections panel
  document.getElementById('results-container')?.addEventListener('click', (event) => {
    if (event.target.closest('#jump-full-report-btn')) {
      const host = document.getElementById('apsidal-report-host');
      if (host) host.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  // Full Apsidal Report Dashboard & What-If Simulator & Compare View
  const reportHost = document.getElementById('apsidal-report-host');
  if (reportHost) {
    reportHost.addEventListener('click', (event) => {
      if (event.target.closest('#report-save-btn')) {
        saveCurrentOrbit();
        return;
      }
      if (event.target.closest('#report-compare-jump-btn')) {
        document.getElementById('compare-roles-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (event.target.closest('#report-whatif-jump-btn')) {
        document.getElementById('what-if-simulator-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (event.target.closest('#report-advisor-btn')) {
        openDrawer('advisor');
        return;
      }
      if (event.target.closest('#report-print-btn')) {
        window.print();
        return;
      }
      if (event.target.closest('#report-export-btn')) {
        exportReportJson();
        return;
      }
      if (event.target.closest('#report-edit-inputs-btn')) {
        scrollToTrajectory();
        return;
      }

      const roleTrigger = event.target.closest('[data-select-report-role]');
      if (roleTrigger) {
        const nextTitle = roleTrigger.getAttribute('data-select-report-role');
        if (nextTitle && nextTitle !== state.selectedReportRole) {
          state.selectedReportRole = nextTitle;
          state.simState = {
            learnedMissingSkills: [],
            addInternshipOrProject: false,
            weeklyHours: state.wizardDraft.weeklyHours || 14,
            relocationOpenness: state.wizardDraft.relocation || 'Open Within Country',
          };
          renderApsidalReportSection();
        }
        return;
      }

      // What-If skill toggles
      const simSkillBtn = event.target.closest('[data-sim-skill]');
      if (simSkillBtn) {
        const skill = simSkillBtn.getAttribute('data-sim-skill');
        if (skill) {
          const list = [...(state.simState.learnedMissingSkills || [])];
          const idx = list.indexOf(skill);
          if (idx >= 0) list.splice(idx, 1);
          else list.push(skill);
          state.simState.learnedMissingSkills = list;
          renderApsidalReportSection();
        }
        return;
      }

      if (event.target.closest('#sim-proof-toggle')) {
        state.simState.addInternshipOrProject = !state.simState.addInternshipOrProject;
        renderApsidalReportSection();
        return;
      }

      const simRelocBtn = event.target.closest('[data-sim-reloc]');
      if (simRelocBtn) {
        const rel = simRelocBtn.getAttribute('data-sim-reloc');
        if (rel) {
          state.simState.relocationOpenness = rel;
          renderApsidalReportSection();
        }
        return;
      }

      if (event.target.closest('#sim-reset-btn')) {
        state.simState = {
          learnedMissingSkills: [],
          addInternshipOrProject: false,
          weeklyHours: state.wizardDraft.weeklyHours || 14,
          relocationOpenness: state.wizardDraft.relocation || 'Open Within Country',
        };
        renderApsidalReportSection();
        return;
      }

      // Side-by-side compare toggle
      const compareBtn = event.target.closest('[data-toggle-compare]');
      if (compareBtn) {
        const title = compareBtn.getAttribute('data-toggle-compare');
        if (title) {
          const list = [...state.compareTitles];
          const idx = list.indexOf(title);
          if (idx >= 0) {
            list.splice(idx, 1);
          } else if (list.length < 3) {
            list.push(title);
          }
          state.compareTitles = list;
          renderApsidalReportSection();
        }
      }
    });

    reportHost.addEventListener('input', (event) => {
      if (event.target && event.target.id === 'sim-hours-slider') {
        state.simState.weeklyHours = Number(event.target.value);
        renderApsidalReportSection();
      }
    });

    reportHost.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        const roleTrigger = event.target.closest('[data-select-report-role]');
        if (roleTrigger && roleTrigger.tagName.toLowerCase() === 'g') {
          event.preventDefault();
          const nextTitle = roleTrigger.getAttribute('data-select-report-role');
          if (nextTitle) {
            state.selectedReportRole = nextTitle;
            renderApsidalReportSection();
          }
        }
      }
    });
  }

  // Ask Apsidal Advisor Drawer interactions
  async function submitAdvisorQuestion(questionText) {
    const question = String(questionText || '').trim();
    if (!question || state.advisorLoading) return;
    if (!state.advisorAvailable) {
      state.advisorError = 'Live AI Advisor chat activates automatically when GEMINI_API_KEY is configured on the server.';
      renderAdvisorPanel();
      return;
    }

    state.advisorError = '';
    state.advisorMessages.push({ role: 'user', content: question });
    state.advisorLoading = true;
    renderAdvisorPanel();

    const reportContext = state.report
      ? {
          recommendedOrbit: {
            title: state.report.recommendedOrbit.jobTitle,
            overallScore: state.report.recommendedOrbit.overallScore,
            comfortFit: state.report.recommendedOrbit.comfortFit,
            hiringProbability: state.report.recommendedOrbit.hiringProbability,
            missingSkills: state.report.recommendedOrbit.missingSkills,
            timeToReady: state.report.recommendedOrbit.timeToReady,
          },
          highestComfortMatch: state.report.highestComfortMatch.jobTitle,
          highestHiringMatch: state.report.highestHiringMatch.jobTitle,
          weeklyHours: state.wizardDraft.weeklyHours,
          stage: state.wizardDraft.stage,
          currency: state.currency,
        }
      : {};

    const result = await askApsidalAdvisor({
      question,
      reportContext,
      history: state.advisorMessages.slice(0, -1),
    });

    state.advisorLoading = false;
    if (result.ok) {
      state.advisorMessages.push({ role: 'assistant', content: result.reply });
    } else {
      state.advisorError = result.message;
    }
    renderAdvisorPanel();
  }

  const advisorDrawer = document.getElementById('advisor-drawer');
  if (advisorDrawer) {
    advisorDrawer.addEventListener('click', (event) => {
      if (event.target.closest('#close-advisor-drawer')) {
        closeAllDrawers();
        return;
      }
      if (event.target.closest('#open-quasar-from-advisor-btn')) {
        openQuasarPopup();
        return;
      }
      const starterBtn = event.target.closest('[data-advisor-prompt]');
      if (starterBtn) {
        submitAdvisorQuestion(starterBtn.getAttribute('data-advisor-prompt'));
      }
    });

    advisorDrawer.addEventListener('submit', (event) => {
      if (event.target && event.target.id === 'advisor-form') {
        event.preventDefault();
        const input = document.getElementById('advisor-question-input');
        if (input) {
          const val = input.value;
          input.value = '';
          submitAdvisorQuestion(val);
        }
      }
    });
  }

  // Compact Floating Quasar AI Quick-Q&A Popup actions
  async function submitQuasarQuestion(questionText) {
    const question = String(questionText || '').trim();
    if (!question || state.quasarLoading) return;

    state.quasarError = '';
    state.quasarStatusLabel = 'Thinking...';
    state.quasarMessages.push({ role: 'user', content: question });
    const assistantMsg = { role: 'assistant', content: '' };
    state.quasarMessages.push(assistantMsg);
    state.quasarLoading = true;
    renderQuasarPopupPanel();

    const contextSummary = state.quasarIncludeContext
      ? buildQuasarContextSnippet(state.report, state.wizardDraft, state.currency)
      : '';

    const result = await askQuasarPopup({
      message: question,
      sessionId: state.quasarSessionId,
      contextSummary,
      onStep: (label) => {
        state.quasarStatusLabel = label;
        const list = document.getElementById('quasar-popup-messages');
        const lastText = list?.querySelector('.quasar-msg:last-of-type .quasar-msg-text');
        if (lastText && !assistantMsg.content) {
          lastText.textContent = label;
        }
      },
      onDelta: (partialText) => {
        assistantMsg.content = partialText;
        const list = document.getElementById('quasar-popup-messages');
        const lastText = list?.querySelector('.quasar-msg:last-of-type .quasar-msg-text');
        if (lastText) {
          lastText.textContent = partialText;
          list.scrollTop = list.scrollHeight;
        }
      },
    });

    state.quasarLoading = false;
    if (result.ok) {
      assistantMsg.content = result.reply;
    } else {
      state.quasarMessages.pop();
      state.quasarError = result.message;
    }
    renderQuasarPopupPanel();
    document.getElementById('quasar-popup-input')?.focus({ preventScroll: true });
  }

  const quasarPopup = document.getElementById('quasar-popup');
  if (quasarPopup) {
    quasarPopup.addEventListener('click', (event) => {
      if (event.target.closest('#close-quasar-popup')) {
        closeQuasarPopup();
        return;
      }
      if (event.target.closest('#quasar-reset-btn')) {
        if (state.quasarLoading) return;
        state.quasarMessages = [];
        state.quasarError = '';
        state.quasarStatusLabel = 'Thinking...';
        state.quasarSessionId = `apsidal-${Math.random().toString(36).slice(2, 10)}`;
        renderQuasarPopupPanel();
        document.getElementById('quasar-popup-input')?.focus({ preventScroll: true });
        return;
      }
      const starterBtn = event.target.closest('[data-quasar-starter]');
      if (starterBtn) {
        submitQuasarQuestion(starterBtn.getAttribute('data-quasar-starter'));
      }
    });

    quasarPopup.addEventListener('change', (event) => {
      if (event.target && event.target.id === 'quasar-context-checkbox') {
        state.quasarIncludeContext = Boolean(event.target.checked);
      }
    });

    quasarPopup.addEventListener('submit', (event) => {
      if (event.target && event.target.id === 'quasar-popup-form') {
        event.preventDefault();
        const input = document.getElementById('quasar-popup-input');
        if (input) {
          const val = input.value;
          input.value = '';
          submitQuasarQuestion(val);
        }
      }
    });
  }

  // 5-Step PredictorWizard Event Delegation
  const wizardHost = document.getElementById('predictor-wizard-host');
  if (wizardHost) {
    wizardHost.addEventListener('click', (event) => {
      // Sample profile presets
      const sampleBtn = event.target.closest('[data-load-sample]');
      if (sampleBtn) {
        const sampleId = sampleBtn.getAttribute('data-load-sample');
        const sample = SAMPLE_WIZARD_PROFILES.find((s) => s.id === sampleId);
        if (sample) {
          const prevStep = state.wizardDraft.currentStep;
          state.wizardDraft = sanitizeWizardDraft({
            ...sample.draft,
            currentStep: prevStep,
          });
          state.confirmResetDraft = false;
          state.allSkills = mergeAndSortSkills(state.allSkills, getSelectedSkillsList());
          state.pinnedBenchmarkId = state.wizardDraft.targetRoleId || null;
          state.errorMessage = '';
          state.lastSavedToast = false;
          commitWizardDraft();
          showToast(`Loaded "${sample.label}" sample profile.`, 'success');
        }
        return;
      }

      // Reset draft with inline confirmation
      if (event.target.closest('#wizard-reset-btn')) {
        if (getSelectedSkillsList().length === 0 && state.predictions.length === 0) {
          state.wizardDraft = createDefaultWizardDraft();
          commitWizardDraft();
          showToast('Wizard draft reset.', 'info');
        } else {
          state.confirmResetDraft = true;
          renderWizard();
        }
        return;
      }

      if (event.target.closest('#wizard-reset-cancel-btn')) {
        state.confirmResetDraft = false;
        renderWizard();
        return;
      }

      if (event.target.closest('#wizard-reset-confirm-btn')) {
        state.confirmResetDraft = false;
        state.wizardDraft = createDefaultWizardDraft();
        state.wizardSkillSearch = '';
        state.wizardSkillCategory = 'All';
        state.pinnedBenchmarkId = null;
        state.predictions = [];
        state.report = null;
        state.errorMessage = '';
        state.lastSavedToast = false;
        commitWizardDraft();
        renderResults();
        renderApsidalReportSection();
        showToast('Wizard draft cleared.', 'info');
        return;
      }

      // Stepper navigation
      const stepTab = event.target.closest('[data-wizard-step]');
      if (stepTab) {
        const targetStep = Number(stepTab.getAttribute('data-wizard-step'));
        if (targetStep >= 1 && targetStep <= 5) {
          state.wizardDraft.currentStep = targetStep;
          commitWizardDraft();
        }
        return;
      }

      if (event.target.closest('#wizard-prev-btn')) {
        state.wizardDraft.currentStep = Math.max(1, (state.wizardDraft.currentStep || 1) - 1);
        commitWizardDraft();
        return;
      }

      if (event.target.closest('#wizard-next-btn')) {
        state.wizardDraft.currentStep = Math.min(5, (state.wizardDraft.currentStep || 1) + 1);
        commitWizardDraft();
        return;
      }

      // Launch trajectory prediction
      if (event.target.closest('#predict-btn')) {
        calculateTrajectory();
        return;
      }

      // Currency sync inside wizard Step 1
      const currencyBtn = event.target.closest('[data-currency-set]');
      if (currencyBtn) {
        setCurrency(currencyBtn.getAttribute('data-currency-set'));
        return;
      }

      // Generic segmented controls
      const segBtn = event.target.closest('[data-draft-set]');
      if (segBtn) {
        const key = segBtn.getAttribute('data-draft-set');
        const val = segBtn.getAttribute('data-draft-val');
        if (key && val !== null) {
          state.wizardDraft[key] = val;
          commitWizardDraft();
        }
        return;
      }

      // Step 2: category tab
      const catBtn = event.target.closest('[data-wizard-cat]');
      if (catBtn) {
        state.wizardSkillCategory = catBtn.getAttribute('data-wizard-cat') || 'All';
        renderWizard();
        return;
      }

      // Step 2: add custom skill
      if (event.target.closest('#wizard-add-custom-skill-btn')) {
        addCustomSkillFromInput();
        return;
      }

      // Step 2: click skill in matrix (add as Beginner, or cycle proficiency)
      const matrixSkillBtn = event.target.closest('[data-wizard-skill]');
      if (matrixSkillBtn) {
        const skill = matrixSkillBtn.getAttribute('data-wizard-skill');
        if (skill) {
          const current = state.wizardDraft.skillProficiencies[skill];
          state.wizardDraft.skillProficiencies[skill] = current ? nextProficiency(current) : 'Beginner';
          state.errorMessage = '';
          state.lastSavedToast = false;
          storageService.saveWizardDraft(state.wizardDraft);
          refreshWizardStep2SkillViews();
          renderPinnedBenchmark();
          updateHeroCalibrationStrip();
        }
        return;
      }

      // Step 2: cycle proficiency in selected tray
      const cycleBtn = event.target.closest('[data-cycle-skill]');
      if (cycleBtn) {
        const skill = cycleBtn.getAttribute('data-cycle-skill');
        if (skill && state.wizardDraft.skillProficiencies[skill]) {
          state.wizardDraft.skillProficiencies[skill] = nextProficiency(
            state.wizardDraft.skillProficiencies[skill]
          );
          state.lastSavedToast = false;
          storageService.saveWizardDraft(state.wizardDraft);
          refreshWizardStep2SkillViews();
        }
        return;
      }

      // Step 2: remove skill in selected tray
      const removeBtn = event.target.closest('[data-remove-skill]');
      if (removeBtn) {
        const skill = removeBtn.getAttribute('data-remove-skill');
        if (skill && state.wizardDraft.skillProficiencies[skill]) {
          delete state.wizardDraft.skillProficiencies[skill];
          state.lastSavedToast = false;
          storageService.saveWizardDraft(state.wizardDraft);
          refreshWizardStep2SkillViews();
          renderPinnedBenchmark();
          updateHeroCalibrationStrip();
        }
        return;
      }

      // Step 2: Proof of Work checklist
      const proofBtn = event.target.closest('[data-toggle-proof]');
      if (proofBtn) {
        const item = proofBtn.getAttribute('data-toggle-proof');
        if (item) {
          const set = new Set(state.wizardDraft.proofOfWork || []);
          if (item === 'None yet') {
            state.wizardDraft.proofOfWork = ['None yet'];
          } else {
            set.delete('None yet');
            if (set.has(item)) set.delete(item);
            else set.add(item);
            state.wizardDraft.proofOfWork = set.size > 0 ? Array.from(set) : ['None yet'];
          }
          commitWizardDraft();
        }
        return;
      }

      // Step 3: Interest domains (max 4)
      const domBtn = event.target.closest('[data-toggle-domain]');
      if (domBtn) {
        const dom = domBtn.getAttribute('data-toggle-domain');
        if (dom) {
          const list = [...(state.wizardDraft.interestDomains || [])];
          const idx = list.indexOf(dom);
          if (idx >= 0) {
            list.splice(idx, 1);
          } else if (list.length < 4) {
            list.push(dom);
          }
          state.wizardDraft.interestDomains = list;
          commitWizardDraft();
        }
        return;
      }

      // Step 4: Flexible salary toggle
      if (event.target.closest('#wizard-salary-flexible-btn')) {
        state.wizardDraft.salaryFlexible = !state.wizardDraft.salaryFlexible;
        commitWizardDraft();
        return;
      }

      // Step 5: Dealbreakers
      const dealBtn = event.target.closest('[data-toggle-dealbreaker]');
      if (dealBtn) {
        const db = dealBtn.getAttribute('data-toggle-dealbreaker');
        if (db) {
          const set = new Set(state.wizardDraft.dealbreakers || []);
          if (set.has(db)) set.delete(db);
          else set.add(db);
          state.wizardDraft.dealbreakers = Array.from(set);
          commitWizardDraft();
        }
      }
    });

    wizardHost.addEventListener('input', (event) => {
      const target = event.target;
      if (!target) return;

      if (target.id === 'wizard-skill-search') {
        state.wizardSkillSearch = target.value;
        refreshWizardStep2SkillViews();
        return;
      }

      if (target.id === 'wizard-custom-bg-input') {
        state.wizardDraft.customBackground = target.value.slice(0, 120);
        storageService.saveWizardDraft(state.wizardDraft);
        return;
      }

      if (target.id === 'wizard-personal-signal') {
        state.wizardDraft.personalSignal = target.value.slice(0, 400);
        storageService.saveWizardDraft(state.wizardDraft);
        return;
      }

      const bipolarId = target.getAttribute('data-bipolar-id');
      if (bipolarId) {
        const val = Number(target.value);
        state.wizardDraft.workStyle[bipolarId] = val;
        storageService.saveWizardDraft(state.wizardDraft);
        const valEl = document.getElementById(`slider-val-${bipolarId}`);
        if (valEl) valEl.textContent = `${val}/10`;
        const sliderDef = BIPOLAR_SLIDERS.find((s) => s.id === bipolarId);
        const descEl = document.getElementById(`slider-desc-${bipolarId}`);
        if (sliderDef && descEl) descEl.textContent = describeSliderValue(sliderDef, val);
        return;
      }

      if (target.id === 'wizard-salary-slider') {
        const num = Number(target.value);
        const isUSD = state.currency === 'USD';
        if (isUSD) state.wizardDraft.minSalaryUSD = num;
        else state.wizardDraft.minSalaryINR = num;
        storageService.saveWizardDraft(state.wizardDraft);
        const readout = document.getElementById('wizard-salary-readout');
        if (readout) readout.textContent = isUSD ? `$${num}k / yr` : `₹${num} LPA`;
        return;
      }

      if (target.id === 'wizard-hours-slider') {
        const hrs = Number(target.value);
        state.wizardDraft.weeklyHours = hrs;
        storageService.saveWizardDraft(state.wizardDraft);
        const readout = document.getElementById('wizard-hours-readout');
        if (readout) readout.textContent = `${hrs} hrs/wk`;
      }
    });

    wizardHost.addEventListener('change', (event) => {
      const target = event.target;
      if (!target) return;

      if (target.id === 'wizard-bg-select') {
        state.wizardDraft.backgroundField = target.value;
        storageService.saveWizardDraft(state.wizardDraft);
        return;
      }

      if (target.id === 'wizard-target-role-select') {
        state.wizardDraft.targetRoleId = target.value;
        state.pinnedBenchmarkId = target.value || null;
        commitWizardDraft();
      }
    });

    wizardHost.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && event.target && event.target.id === 'wizard-custom-skill-input') {
        event.preventDefault();
        addCustomSkillFromInput();
      }
    });
  }

  // Escape closes any active drawer or compact Quasar popup
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (state.quasarOpen) closeQuasarPopup();
      if (state.activeDrawer) closeAllDrawers();
    }
  });
}

let destroyOrbitalCanvas = null;

document.addEventListener('DOMContentLoaded', () => {
  const canvasEl = document.getElementById('orbital-canvas');
  if (canvasEl) {
    destroyOrbitalCanvas = mountOrbitalCanvas(canvasEl);
  }
  initBranding();
  renderHeroPreview();
  renderWhySection();
  renderHowItWorksSection();
  renderAtlasControls();
  renderAtlasGridOnly();
  renderPinnedBenchmark();
  renderWizard();
  renderResults();
  renderApsidalReportSection();
  updateSavedOrbitsCounters();
  updateHeroCalibrationStrip();
  bindEvents();
  loadSkillsCatalog();
  fetchAdvisorStatus().then((status) => {
    state.advisorAvailable = Boolean(status.available);
    state.engineLabel = status.engine || 'Offline Scoring Engine';
  });
});

window.addEventListener('beforeunload', () => {
  if (destroyOrbitalCanvas) {
    destroyOrbitalCanvas();
    destroyOrbitalCanvas = null;
  }
});

/**
 * Pure schema, sample profiles, skill categorization, dual-axis estimation helpers,
 * and draft validation logic for Apsidal's 5-Step PredictorWizard.
 */

import { CAREERS, CAREER_DOMAINS } from '../data/careers.js';

export const WIZARD_STEPS = [
  { num: 1, key: 'foundation', label: 'Foundation' },
  { num: 2, key: 'skills', label: 'Skills & Proof' },
  { num: 3, key: 'workstyle', label: 'Work Style' },
  { num: 4, key: 'constraints', label: 'Constraints' },
  { num: 5, key: 'signal', label: 'Signal & Launch' },
];

export const STAGE_OPTIONS = [
  'High School',
  'Undergraduate',
  'Postgraduate',
  'Fresh Graduate',
  'Working Professional',
  'Career Switcher',
];

export const BACKGROUND_FIELDS = [
  'Computer Science / IT',
  'Data Science / Statistics',
  'Electronics / Mechanical / Core Eng.',
  'Design / UI/UX / Visual Arts',
  'Business / Commerce / Finance',
  'Operations / Management',
  'Life Sciences / Biotech / Health',
  'Media / Communications / Writing',
  'Self-Taught / Non-Traditional',
];

export const EXPERIENCE_LEVELS = [
  'None yet',
  '0–1 yr',
  '1–3 yrs',
  '3–5 yrs',
  '5+ yrs',
];

export const ACADEMIC_STRENGTH_OPTIONS = [
  'Prefer not to say',
  'Hands-On Builder',
  'Steady Performer',
  'Strong Academic Record',
];

export const MARKET_TIER_OPTIONS = [
  'Major Metro / Tier-1',
  'Tier-2/3 City',
  'Remote Global',
  'Flexible',
];

export const SKILL_CATEGORIES = [
  'All',
  'Technical',
  'Data/AI',
  'Design/Creative',
  'Business/Product',
  'Engineering',
  'Communication/Tools',
];

export const PROOF_OF_WORK_OPTIONS = [
  'Built real projects',
  'Completed internship(s)',
  'Active portfolio / GitHub / case studies',
  'Relevant certifications',
  'Hackathons / competitions',
  'Freelance / client work',
  'None yet',
];

export const PROJECT_COUNT_OPTIONS = ['0', '1–2', '3–5', '6+'];

export const INTEREST_DOMAIN_OPTIONS = CAREER_DOMAINS.filter((d) => d !== 'All Domains');

export const BIPOLAR_SLIDERS = [
  {
    id: 'focusCollab',
    leftLabel: 'Deep Solo Focus',
    rightLabel: 'Constant Team Collaboration',
    lowText: 'Long uninterrupted solo maker blocks',
    midText: 'Balanced solo execution + daily syncs',
    highText: 'High-frequency pairing, workshops & cross-team alignment',
  },
  {
    id: 'structureAmbiguity',
    leftLabel: 'Structured & Predictable',
    rightLabel: 'Ambiguous & Fast-Changing',
    lowText: 'Clear specs, stable checklists & defined guardrails',
    midText: 'Iterative sprints with moderate discovery',
    highText: '0→1 ambiguity, shifting priorities & rapid pivots',
  },
  {
    id: 'systemsPeople',
    leftLabel: 'Building Systems & Code',
    rightLabel: 'People, Strategy & Communication',
    lowText: 'Architecture, tooling & hands-on technical depth',
    midText: 'Technical execution paired with stakeholder translation',
    highText: 'Facilitation, product narrative & customer alignment',
  },
  {
    id: 'theoryPractice',
    leftLabel: 'Research & Theory',
    rightLabel: 'Practical, Hands-On Execution',
    lowText: 'First-principles modeling, benchmarks & literature depth',
    midText: 'Applied experimentation grounded in fundamentals',
    highText: 'Shipping pragmatic solutions & rapid field iteration',
  },
  {
    id: 'creativeAnalytical',
    leftLabel: 'Creative & Visual',
    rightLabel: 'Analytical & Quantitative',
    lowText: 'Visual craft, interaction polish & expressive storytelling',
    midText: 'Structured design informed by metrics',
    highText: 'Statistical rigor, SQL/modeling & empirical proof',
  },
];

export const ENVIRONMENT_PREFERENCES = [
  'Stable Corporate / MNC',
  'High-Growth Startup',
  'Research / Academia',
  'Freelance / Indie',
  'Any',
];

export const RELOCATION_OPTIONS = [
  'Strict Local Only',
  'Open Within Country',
  'Open Globally',
  'Remote Only',
];

export const TIMELINE_OPTIONS = [
  'Immediate 0–3 mo',
  '3–6 mo',
  '6–12 mo',
  '1–3 yrs',
];

export const DEALBREAKER_OPTIONS = [
  'Cold calling/sales',
  'Heavy advanced math',
  'Coding all day',
  'Public speaking/pitching',
  'Repetitive manual work',
  '24/7 on-call shifts',
  'Strict in-office 5 days/week',
  'Writing long reports',
];

export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const CATEGORY_MATCHERS = {
  'Data/AI': [
    'python', 'sql', 'machine learning', 'deep learning', 'statistics', 'math', 'pytorch',
    'tensorflow', 'scikit', 'mlops', 'data', 'nlp', 'computer vision', 'opencv', 'cnn',
    'cuda', 'etl', 'spark', 'airflow', 'dbt', 'warehousing', '\\bbi\\b', 'power bi', 'tableau',
    'analytics', 'forecasting', 'llm', 'transformers', 'embeddings', 'vector', 'snowflake',
    'bigquery', 'redshift', 'pandas', 'genomics', '\\bgis\\b', 'spatial analysis', 'evaluation', 'responsible ai',
  ],
  'Design/Creative': [
    'figma', 'ui/ux', '\\bux\\b', '\\bui\\b', 'wirefram', 'prototyp', 'interaction design', 'design system',
    'accessibility', 'user research', 'user flows', 'storyboard', 'multimedia', 'storytelling',
    '3d graphics', 'spatial computing', 'visual', 'copywriting', 'd3\\.js',
  ],
  'Business/Product': [
    'strategy', 'roadmapping', 'roadmap', 'stakeholder', 'agile', 'customer', 'product',
    'finance', 'financial', 'risk', 'compliance', 'banking', '\\berp\\b', 'hris', 'workforce',
    '\\bseo\\b', '\\bsem\\b', 'marketing', 'campaign', '\\bcrm\\b', 'budget', 'leadership', 'governance',
    'facilitation', 'coaching', 'jira', 'ceremonies', 'pre-sales', 'selling', 'policy',
  ],
  Engineering: [
    'embedded', 'rtos', 'microcontroller', 'hardware', '\\bros\\b', 'sensors', 'control systems',
    'c\\+\\+', '\\brust\\b', '\\bgo\\b', 'compilers', 'llvm', 'systems programming', 'multithreading',
    'memory safety', 'robotics', 'simulation', 'unity', 'unreal', 'physics', 'graphics',
    '\\bcad\\b', 'aerospace', 'orbital',
  ],
  'Communication/Tools': [
    'documentation', 'api docs', 'markdown', 'editing', 'research', 'literature',
    'writing', 'teaching', 'elearning', '\\blms\\b', 'support', 'ticketing', 'communication',
    'excel', 'reporting', 'dashboards', '\\bcms\\b', 'notion', 'confluence',
  ],
};

export function categorizeSkill(skillName) {
  const lower = String(skillName || '').toLowerCase();
  for (const [category, patterns] of Object.entries(CATEGORY_MATCHERS)) {
    if (patterns.some((pat) => new RegExp(pat, 'i').test(lower))) {
      return category;
    }
  }
  return 'Technical';
}

export function createDefaultWizardDraft() {
  return {
    currentStep: 1,
    // Step 1
    stage: 'Undergraduate',
    backgroundField: 'Computer Science / IT',
    customBackground: '',
    experienceLevel: '0–1 yr',
    academicStrength: 'Steady Performer',
    marketTier: 'Major Metro / Tier-1',
    // Step 2
    skillProficiencies: {}, // { [skillName]: 'Beginner' | 'Intermediate' | 'Advanced' }
    proofOfWork: ['Built real projects'],
    projectCount: '1–2',
    // Step 3
    interestDomains: ['AI/ML & Data', 'Software & Cloud'],
    workStyle: {
      focusCollab: 4,
      structureAmbiguity: 6,
      systemsPeople: 3,
      theoryPractice: 7,
      creativeAnalytical: 7,
    },
    // Step 4
    workEnvironment: 'Any',
    minSalaryINR: 6,
    minSalaryUSD: 75,
    salaryFlexible: false,
    relocation: 'Open Within Country',
    weeklyHours: 14,
    timeline: '3–6 mo',
    // Step 5
    dealbreakers: [],
    personalSignal: '',
    targetRoleId: '',
  };
}

export const SAMPLE_WIZARD_PROFILES = [
  {
    id: 'cs-undergrad',
    label: 'CS Undergrad',
    draft: {
      currentStep: 1,
      stage: 'Undergraduate',
      backgroundField: 'Computer Science / IT',
      customBackground: '',
      experienceLevel: '0–1 yr',
      academicStrength: 'Hands-On Builder',
      marketTier: 'Major Metro / Tier-1',
      skillProficiencies: {
        Python: 'Intermediate',
        SQL: 'Intermediate',
        'Machine Learning': 'Beginner',
        Docker: 'Beginner',
        APIs: 'Intermediate',
      },
      proofOfWork: ['Built real projects', 'Active portfolio / GitHub / case studies', 'Hackathons / competitions'],
      projectCount: '3–5',
      interestDomains: ['AI/ML & Data', 'Software & Cloud'],
      workStyle: {
        focusCollab: 4,
        structureAmbiguity: 6,
        systemsPeople: 3,
        theoryPractice: 7,
        creativeAnalytical: 8,
      },
      workEnvironment: 'High-Growth Startup',
      minSalaryINR: 8,
      minSalaryUSD: 95,
      salaryFlexible: false,
      relocation: 'Open Within Country',
      weeklyHours: 18,
      timeline: '3–6 mo',
      dealbreakers: ['Cold calling/sales', '24/7 on-call shifts'],
      personalSignal: 'Built a small RAG semantic search app for campus course notes and enjoyed tuning retrieval quality.',
      targetRoleId: 'ml-engineer',
    },
  },
  {
    id: 'creative-generalist',
    label: 'Creative Generalist',
    draft: {
      currentStep: 1,
      stage: 'Fresh Graduate',
      backgroundField: 'Design / UI/UX / Visual Arts',
      customBackground: '',
      experienceLevel: '0–1 yr',
      academicStrength: 'Hands-On Builder',
      marketTier: 'Remote Global',
      skillProficiencies: {
        Figma: 'Advanced',
        'UI/UX': 'Intermediate',
        Prototyping: 'Intermediate',
        'User Research': 'Intermediate',
        HTML: 'Beginner',
        CSS: 'Beginner',
        Copywriting: 'Intermediate',
      },
      proofOfWork: ['Built real projects', 'Active portfolio / GitHub / case studies', 'Freelance / client work'],
      projectCount: '3–5',
      interestDomains: ['Product & UI/UX Design', 'DevRel/Technical Content', 'Growth/Digital Strategy'],
      workStyle: {
        focusCollab: 6,
        structureAmbiguity: 7,
        systemsPeople: 7,
        theoryPractice: 8,
        creativeAnalytical: 3,
      },
      workEnvironment: 'Any',
      minSalaryINR: 6,
      minSalaryUSD: 80,
      salaryFlexible: true,
      relocation: 'Remote Only',
      weeklyHours: 15,
      timeline: '3–6 mo',
      dealbreakers: ['Heavy advanced math', 'Coding all day', '24/7 on-call shifts'],
      personalSignal: 'Redesigned onboarding flows for a local nonprofit and loved watching user task completion jump.',
      targetRoleId: 'product-designer-ai',
    },
  },
  {
    id: 'career-switcher',
    label: 'Career Switcher',
    draft: {
      currentStep: 1,
      stage: 'Career Switcher',
      backgroundField: 'Operations / Management',
      customBackground: '3.5 years in supply chain operations',
      experienceLevel: '3–5 yrs',
      academicStrength: 'Steady Performer',
      marketTier: 'Flexible',
      skillProficiencies: {
        SQL: 'Intermediate',
        Excel: 'Advanced',
        Analytics: 'Intermediate',
        'Power BI': 'Intermediate',
        Python: 'Beginner',
        'Stakeholder Management': 'Advanced',
      },
      proofOfWork: ['Built real projects', 'Relevant certifications'],
      projectCount: '1–2',
      interestDomains: ['AI/ML & Data', 'Climate/CleanTech', 'FinTech & Quant'],
      workStyle: {
        focusCollab: 5,
        structureAmbiguity: 5,
        systemsPeople: 5,
        theoryPractice: 8,
        creativeAnalytical: 8,
      },
      workEnvironment: 'Stable Corporate / MNC',
      minSalaryINR: 10,
      minSalaryUSD: 100,
      salaryFlexible: false,
      relocation: 'Open Within Country',
      weeklyHours: 10,
      timeline: '6–12 mo',
      dealbreakers: ['Cold calling/sales', 'Strict in-office 5 days/week'],
      personalSignal: 'Automated weekly inventory variance models in SQL/Excel; want to transition into full-time analytics engineering.',
      targetRoleId: 'analytics-engineer',
    },
  },
];

export function nextProficiency(currentLevel) {
  const idx = PROFICIENCY_LEVELS.indexOf(currentLevel);
  if (idx === -1) return PROFICIENCY_LEVELS[0];
  return PROFICIENCY_LEVELS[(idx + 1) % PROFICIENCY_LEVELS.length];
}

export function describeSliderValue(sliderDef, rawValue) {
  const val = Number(rawValue) || 5;
  if (val <= 3) return sliderDef.lowText;
  if (val >= 8) return sliderDef.highText;
  return sliderDef.midText;
}

export function sanitizeWizardDraft(raw) {
  const base = createDefaultWizardDraft();
  if (!raw || typeof raw !== 'object') return base;

  const stepNum = Number(raw.currentStep);
  const currentStep = Number.isInteger(stepNum) && stepNum >= 1 && stepNum <= 5 ? stepNum : 1;

  const skillProficiencies = {};
  if (raw.skillProficiencies && typeof raw.skillProficiencies === 'object') {
    for (const [skill, level] of Object.entries(raw.skillProficiencies)) {
      if (skill.trim() && PROFICIENCY_LEVELS.includes(level)) {
        skillProficiencies[skill.trim()] = level;
      }
    }
  }

  const interestDomains = Array.isArray(raw.interestDomains)
    ? raw.interestDomains.filter((d) => INTEREST_DOMAIN_OPTIONS.includes(d)).slice(0, 4)
    : base.interestDomains;

  const proofOfWork = Array.isArray(raw.proofOfWork)
    ? raw.proofOfWork.filter((p) => PROOF_OF_WORK_OPTIONS.includes(p))
    : base.proofOfWork;

  const dealbreakers = Array.isArray(raw.dealbreakers)
    ? raw.dealbreakers.filter((d) => DEALBREAKER_OPTIONS.includes(d))
    : [];

  const workStyle = { ...base.workStyle };
  if (raw.workStyle && typeof raw.workStyle === 'object') {
    for (const slider of BIPOLAR_SLIDERS) {
      const n = Number(raw.workStyle[slider.id]);
      if (Number.isFinite(n)) {
        workStyle[slider.id] = Math.min(10, Math.max(1, Math.round(n)));
      }
    }
  }

  return {
    ...base,
    currentStep,
    stage: STAGE_OPTIONS.includes(raw.stage) ? raw.stage : base.stage,
    backgroundField: typeof raw.backgroundField === 'string' && raw.backgroundField ? raw.backgroundField : base.backgroundField,
    customBackground: typeof raw.customBackground === 'string' ? raw.customBackground.slice(0, 120) : '',
    experienceLevel: EXPERIENCE_LEVELS.includes(raw.experienceLevel) ? raw.experienceLevel : base.experienceLevel,
    academicStrength: ACADEMIC_STRENGTH_OPTIONS.includes(raw.academicStrength) ? raw.academicStrength : base.academicStrength,
    marketTier: MARKET_TIER_OPTIONS.includes(raw.marketTier) ? raw.marketTier : base.marketTier,
    skillProficiencies,
    proofOfWork: proofOfWork.length > 0 ? proofOfWork : ['None yet'],
    projectCount: PROJECT_COUNT_OPTIONS.includes(raw.projectCount) ? raw.projectCount : base.projectCount,
    interestDomains,
    workStyle,
    workEnvironment: ENVIRONMENT_PREFERENCES.includes(raw.workEnvironment) ? raw.workEnvironment : base.workEnvironment,
    minSalaryINR: Number.isFinite(Number(raw.minSalaryINR)) ? Math.min(45, Math.max(3, Number(raw.minSalaryINR))) : base.minSalaryINR,
    minSalaryUSD: Number.isFinite(Number(raw.minSalaryUSD)) ? Math.min(240, Math.max(40, Number(raw.minSalaryUSD))) : base.minSalaryUSD,
    salaryFlexible: Boolean(raw.salaryFlexible),
    relocation: RELOCATION_OPTIONS.includes(raw.relocation) ? raw.relocation : base.relocation,
    weeklyHours: Number.isFinite(Number(raw.weeklyHours)) ? Math.min(45, Math.max(3, Number(raw.weeklyHours))) : base.weeklyHours,
    timeline: TIMELINE_OPTIONS.includes(raw.timeline) ? raw.timeline : base.timeline,
    dealbreakers,
    personalSignal: typeof raw.personalSignal === 'string' ? raw.personalSignal.slice(0, 400) : '',
    targetRoleId:
      typeof raw.targetRoleId === 'string' && (!raw.targetRoleId || CAREERS.some((c) => c.id === raw.targetRoleId))
        ? raw.targetRoleId
        : '',
  };
}

export function validateWizardLaunch(draft) {
  const skills = Object.keys(draft.skillProficiencies || {});
  const warnings = [];
  if (skills.length === 0) {
    warnings.push('Select at least one skill in Step 2 so Apsidal can vector your periapsis trajectory.');
  }
  if ((draft.interestDomains || []).length === 0) {
    warnings.push('No curiosity domain selected in Step 3 — Comfort Fit will use work-style sliders only.');
  }
  return {
    canLaunch: skills.length > 0,
    skillCount: skills.length,
    warnings,
  };
}

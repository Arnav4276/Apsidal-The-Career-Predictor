/**
 * Pure report enrichment, dual-axis verdict summary, 6-axis radar vectors,
 * phase-by-phase roadmap generator, and real-time What-If orbit simulation
 * for Apsidal's Results Dashboard ("Apsidal Report").
 */

import { CAREERS } from '../data/careers.js';
import { formatSalaryRange } from './atlasFilter.js';
import { categorizeSkill } from './wizardModel.js';

export const TRANSITION_MESSAGES = [
  'Mapping skill vectors...',
  'Evaluating work-style comfort...',
  'Benchmarking hiring probability...',
  'Synthesizing transition roadmap...',
];

const PROFICIENCY_SCORE = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function getQuadrantLabel(hiringProbability, comfortFit) {
  const hp = Number(hiringProbability) || 0;
  const cf = Number(comfortFit) || 0;
  if (hp >= 60 && cf >= 65) return 'Peak Orbit';
  if (hp >= 60 && cf < 65) return 'Safe Launchpad';
  if (hp < 60 && cf >= 65) return 'Stretch Aspiration';
  return 'High Friction';
}

export function formatTimeToReady(weeks) {
  const w = Math.max(0, Math.round(Number(weeks) || 0));
  if (w <= 1) return 'Ready now';
  if (w <= 7) return `${w} wks`;
  const months = Math.max(2, Math.round(w / 4.3));
  return `${months} mos`;
}

/**
 * Matches a raw dataset Job_Role string to a curated Career Atlas record,
 * or synthesizes realistic metadata if the CSV role isn't one of the 22 Atlas entries.
 */
export function matchCareerMetadata(jobTitle) {
  const lower = String(jobTitle || '').trim().toLowerCase();
  if (!lower) return null;

  const exact = CAREERS.find((c) => c.title.toLowerCase() === lower);
  if (exact) return exact;

  // Token overlap match against curated Atlas careers
  const titleTokens = lower.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
  let best = null;
  let bestScore = 0;

  for (const career of CAREERS) {
    const careerTokens = career.title.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
    const shared = titleTokens.filter((t) => careerTokens.includes(t)).length;
    if (shared > bestScore) {
      bestScore = shared;
      best = career;
    }
  }

  if (best && bestScore >= 1) {
    return {
      ...best,
      id: `role-${lower.replace(/[^a-z0-9]+/g, '-')}`,
      title: jobTitle,
    };
  }

  // Deterministic domain inference for remaining CSV roles
  let domain = 'Software & Cloud';
  let lowCoding = false;
  let salaryINR = { entry: [6, 11], mid: [12, 24], senior: [26, 48] };
  let salaryUSD = { entry: [80, 110], mid: [115, 160], senior: [165, 225] };
  let competition = 'Moderate';

  if (/(data|ml|ai|nlp|vision|analytics|bi|scientist|learning|llm|search|speech)/.test(lower)) {
    domain = 'AI/ML & Data';
    salaryINR = { entry: [7, 14], mid: [15, 28], senior: [30, 56] };
    salaryUSD = { entry: [90, 125], mid: [130, 175], senior: [180, 245] };
    competition = 'High';
  } else if (/(security|soc|threat|penetration|iam|forensics)/.test(lower)) {
    domain = 'Cybersecurity';
    salaryINR = { entry: [6, 12], mid: [13, 25], senior: [26, 48] };
    salaryUSD = { entry: [85, 115], mid: [120, 160], senior: [165, 220] };
  } else if (/(design|ux|ui|accessibility|learning|content|writer|marketing|seo|product)/.test(lower)) {
    domain = /(design|ux|ui)/.test(lower) ? 'Product & UI/UX Design' : 'Growth/Digital Strategy';
    lowCoding = true;
    salaryINR = { entry: [5, 10], mid: [11, 22], senior: [24, 44] };
    salaryUSD = { entry: [75, 105], mid: [110, 150], senior: [155, 210] };
  } else if (/(embedded|robotics|hardware|firmware|aerospace|gis|compiler)/.test(lower)) {
    domain = 'Core Engineering & SpaceTech';
    salaryINR = { entry: [6, 12], mid: [13, 24], senior: [25, 45] };
    salaryUSD = { entry: [85, 118], mid: [120, 165], senior: [165, 220] };
  } else if (/(finance|risk|credit|quant|fraud|erp)/.test(lower)) {
    domain = 'FinTech & Quant';
    salaryINR = { entry: [7, 13], mid: [14, 28], senior: [28, 52] };
    salaryUSD = { entry: [88, 120], mid: [125, 170], senior: [175, 235] };
  }

  return {
    id: `role-${lower.replace(/[^a-z0-9]+/g, '-')}`,
    title: jobTitle,
    domain,
    summary: `Applied ${jobTitle} trajectory balancing core technical delivery, cross-functional reliability, and measurable business outcomes.`,
    salaryINR,
    salaryUSD,
    competition,
    highDemand: /(engineer|analyst|security|data|cloud|ai|developer)/.test(lower),
    entryFriendly: !/(architect|principal|staff|lead)/.test(lower),
    remoteFriendly: !/(hardware|embedded|robotics|field|network)/.test(lower),
    lowCoding,
    workStyle: { focusCollab: 5, structureAmbiguity: 5, systemsPeople: lowCoding ? 7 : 3 },
    toughRealities: [
      `Hiring screens for ${jobTitle} weigh shipped evidence higher than standalone certificates.`,
      'Early-stage interviews test edge cases, debugging habits, and crisp trade-off explanations.',
    ],
    bestFor: ['Practitioners with portfolio proof', 'Structured problem solvers'],
  };
}

export function compute6AxisRadar(rawRow, meta, wizardDraft = {}) {
  const profMap = wizardDraft.skillProficiencies || {};
  const selectedSkills = Object.keys(profMap);
  const ws = wizardDraft.workStyle || {};

  let techPts = 0;
  let analyticalPts = 0;
  let commPts = 0;
  let creativePts = 0;

  for (const skill of selectedSkills) {
    const w = PROFICIENCY_SCORE[profMap[skill]] || 1;
    const cat = categorizeSkill(skill);
    if (cat === 'Technical' || cat === 'Engineering') techPts += w * 14;
    else if (cat === 'Data/AI') analyticalPts += w * 15;
    else if (cat === 'Communication/Tools' || cat === 'Business/Product') commPts += w * 15;
    else if (cat === 'Design/Creative') creativePts += w * 16;
  }

  const matchedCount = (rawRow.matched_skills || []).length;
  const reqCount = Math.max(1, (rawRow.matched_skills || []).length + (rawRow.missing_skills || []).length);
  const coveragePct = (matchedCount / reqCount) * 100;

  const proofItems = (wizardDraft.proofOfWork || []).filter((p) => p !== 'None yet');
  const expMap = { 'None yet': 18, '0–1 yr': 36, '1–3 yrs': 60, '3–5 yrs': 78, '5+ yrs': 92 };
  const expScore = expMap[wizardDraft.experienceLevel] ?? 32;
  const projectMap = { '0': 10, '1–2': 38, '3–5': 68, '6+': 90 };
  const projectScore = projectMap[wizardDraft.projectCount] ?? 35;

  const userProfile = {
    Technical: clamp(Math.round(28 + techPts + (10 - (ws.systemsPeople ?? 5)) * 2.5), 18, 96),
    Analytical: clamp(Math.round(25 + analyticalPts + (ws.creativeAnalytical ?? 5) * 4), 18, 96),
    Communication: clamp(Math.round(26 + commPts + (ws.systemsPeople ?? 5) * 3.8 + (ws.focusCollab ?? 5) * 1.5), 20, 95),
    Creativity: clamp(Math.round(24 + creativePts + (11 - (ws.creativeAnalytical ?? 5)) * 3.8), 18, 95),
    'Domain Depth': clamp(Math.round(coveragePct * 0.65 + expScore * 0.35), 20, 96),
    'Proof of Work': clamp(Math.round(proofItems.length * 14 + projectScore * 0.45 + expScore * 0.2), 18, 96),
  };

  // Role benchmark expectations derived from role traits
  const roleLower = `${rawRow.job_title} ${rawRow.required_skills || ''}`.toLowerCase();
  const isCode = /(engineer|developer|architect|devops|systems|backend|mlops|compiler|security)/.test(roleLower);
  const isData = /(data|ml|ai|analytics|statistics|quant|scientist|nlp|vision|bi)/.test(roleLower);
  const isComm = /(product|manager|marketing|advocate|scrum|analyst|consultant|writer|lead|sales)/.test(roleLower);
  const isCreative = /(design|ux|ui|figma|graphic|3d|spatial|storytelling|content|elearning)/.test(roleLower);

  const roleBenchmark = {
    Technical: isCode ? 84 : isData ? 74 : isCreative ? 44 : 58,
    Analytical: isData ? 88 : isCode ? 70 : isComm ? 68 : 54,
    Communication: isComm ? 86 : isCreative ? 76 : 62,
    Creativity: isCreative ? 88 : isComm ? 72 : 52,
    'Domain Depth': meta?.entryFriendly ? 68 : 82,
    'Proof of Work': meta?.competition === 'High' ? 80 : 66,
  };

  return {
    axes: ['Technical', 'Analytical', 'Communication', 'Creativity', 'Domain Depth', 'Proof of Work'],
    userProfile,
    roleBenchmark,
  };
}

function buildStrengthDrivers(rawRow, meta, wizardDraft) {
  const drivers = [];
  const matched = rawRow.matched_skills || [];
  const profMap = wizardDraft.skillProficiencies || {};
  const advancedMatched = matched.filter((s) => profMap[s] === 'Advanced');
  const interMatched = matched.filter((s) => profMap[s] === 'Intermediate');

  if (advancedMatched.length > 0) {
    drivers.push(`Advanced proficiency in ${advancedMatched.slice(0, 3).join(', ')} gives immediate screening credibility.`);
  } else if (interMatched.length > 0) {
    drivers.push(`Solid working fluency in ${interMatched.slice(0, 3).join(', ')} covers core baseline workflows.`);
  } else if (matched.length > 0) {
    drivers.push(`Direct stack overlap on ${matched.slice(0, 3).join(', ')} reduces ramp-up friction.`);
  } else {
    drivers.push(`Adjacent transferable fundamentals from ${wizardDraft.backgroundField || 'your background'} map to core workflows.`);
  }

  const proofItems = (wizardDraft.proofOfWork || []).filter((p) => p !== 'None yet');
  if (proofItems.length >= 2) {
    drivers.push(`Verified proof (${proofItems.slice(0, 2).join(' + ')}) boosts shortlist probability over unverified applicants.`);
  } else if (wizardDraft.experienceLevel && wizardDraft.experienceLevel !== 'None yet') {
    drivers.push(`${wizardDraft.experienceLevel} experience level strengthens real-world execution reliability.`);
  } else {
    drivers.push(`Clear structured learning path exists for ${rawRow.job_title} using focused portfolio artifacts.`);
  }

  const interestDomains = wizardDraft.interestDomains || [];
  if (meta && interestDomains.includes(meta.domain)) {
    drivers.push(`Curiosity alignment with ${meta.domain} sustains 3–5 year momentum and lowers burnout risk.`);
  } else {
    drivers.push(`Daily work rhythm fits your calibrated focus, problem-solving, and collaboration preferences.`);
  }

  return drivers.slice(0, 3);
}

function buildFrictionRisks(rawRow, meta, wizardDraft, currency) {
  const risks = [...(rawRow.friction_notes || [])];
  const missing = rawRow.missing_skills || [];

  if (missing.length >= 3) {
    risks.push(`Missing ${missing.length} target skills (${missing.slice(0, 3).join(', ')}) will bottleneck early resume screens.`);
  } else if (missing.length > 0) {
    risks.push(`Need hands-on proof in ${missing.join(' & ')} before interviewing confidently.`);
  }

  if (meta?.competition === 'High' || meta?.competition === 'Very High') {
    risks.push(`${meta.competition} applicant competition means generic tutorial projects rarely stand out.`);
  }

  if (!wizardDraft.salaryFlexible && meta) {
    const floor = currency === 'USD' ? Number(wizardDraft.minSalaryUSD || 75) : Number(wizardDraft.minSalaryINR || 6);
    const entryMax = currency === 'USD' ? meta.salaryUSD.entry[1] : meta.salaryINR.entry[1];
    if (floor > entryMax) {
      risks.push(
        `Your starting floor (${currency === 'USD' ? `$${floor}k` : `₹${floor} LPA`}) sits above typical entry band (${formatSalaryRange(meta, currency, 'entry')}).`
      );
    }
  }

  if (wizardDraft.relocation === 'Remote Only' && meta && !meta.remoteFriendly) {
    risks.push(`Role tends to favor hybrid or on-site collaboration; remote-only openings are scarcer.`);
  }

  if (risks.length < 2 && Array.isArray(meta?.toughRealities) && meta.toughRealities.length > 0) {
    risks.push(meta.toughRealities[0]);
  }

  return Array.from(new Set(risks)).slice(0, 3);
}

function buildPersonalizedRoadmap(rawRow, meta, wizardDraft, timeToReadyWeeks) {
  const missing = rawRow.missing_skills || [];
  const matched = rawRow.matched_skills || [];
  const hrs = clamp(Number(wizardDraft.weeklyHours) || 12, 3, 45);
  const roleTitle = rawRow.job_title;
  const focusTools = missing.length > 0 ? missing.slice(0, 4) : matched.slice(0, 4);

  const phase1Weeks = Math.max(2, Math.round(timeToReadyWeeks * 0.35));
  const phase2Weeks = Math.max(2, Math.round(timeToReadyWeeks * 0.35));
  const phase3Weeks = Math.max(2, Math.round(timeToReadyWeeks * 0.3));

  const stages = [
    {
      phase: 'Phase 01',
      title: 'Close Core Delta-V Stack',
      duration: `${phase1Weeks} wks · ${hrs} hrs/wk`,
      action:
        missing.length > 0
          ? `Build daily working fluency in ${missing.slice(0, 2).join(' and ')} by refactoring existing scripts or small tasks around real specifications.`
          : `Sharpen edge-case depth and production ergonomics across ${matched.slice(0, 3).join(', ')}.`,
    },
    {
      phase: 'Phase 02',
      title: 'Ship Verifiable Proof of Work',
      duration: `${phase2Weeks} wks · ${hrs} hrs/wk`,
      action: `Build and deploy 1 scoped end-to-end ${roleTitle} artifact with documented trade-offs, benchmarks, and reproducible setup.`,
    },
    {
      phase: 'Phase 03',
      title: 'Production Polish & Tooling',
      duration: `${phase3Weeks} wks · ${hrs} hrs/wk`,
      action:
        missing.length > 2
          ? `Integrate ${missing.slice(2, 4).join(' and ')}, add automated tests/evaluation checks, and write a crisp case-study breakdown.`
          : `Add observability, error handling, and concise architecture notes ready for hiring-manager review.`,
    },
    {
      phase: 'Phase 04',
      title: 'Targeted Orbit Outreach',
      duration: 'Ongoing · 4–6 wks',
      action: `Target ${wizardDraft.marketTier || 'relevant'} teams with tailored role-specific outreach linking directly to your shipped artifact rather than cold volume applies.`,
    },
  ];

  const primarySkill = focusTools[0] || matched[0] || 'Core Stack';
  const secondarySkill = focusTools[1] || matched[1] || primarySkill;

  const projectIdeas = [
    `End-to-End ${roleTitle} Workbench: build a realistic workflow using ${primarySkill} and ${secondarySkill} with reproducible tests and latency/accuracy metrics.`,
    `Diagnostic Case Study & Failure Postmortem: audit a public dataset or open workflow, benchmark baseline vs improved pipeline, and publish clear before/after evidence.`,
    `Production-Ready Mini Service: package your core ${roleTitle} deliverable with automated validation, documentation, and a 3-minute walkthrough demo.`,
  ];

  const entryTitles = meta?.entryFriendly
    ? [`Junior ${roleTitle}`, `Associate ${roleTitle}`, `${roleTitle} I`]
    : [`Associate ${roleTitle}`, `Junior ${meta?.domain?.split('/')[0] || 'Technical'} Specialist`, `${roleTitle} Analyst`];

  return {
    stages,
    projectIdeas,
    focusTools,
    entryTitles,
  };
}

export function enrichPredictionRow(rawRow, wizardDraft = {}, currency = 'INR') {
  const meta = matchCareerMetadata(rawRow.job_title);
  const matched = Array.isArray(rawRow.matched_skills) ? rawRow.matched_skills : [];
  const missing = Array.isArray(rawRow.missing_skills) ? rawRow.missing_skills : [];

  const cosineFit = Math.round(Number(rawRow.cosine_fit ?? rawRow.match_percentage ?? 0) * 10) / 10;
  const hiringProbability = clamp(
    Math.round(Number(rawRow.hiring_probability ?? Math.max(25, cosineFit * 0.85))),
    12,
    97
  );
  const comfortFit = clamp(
    Math.round(Number(rawRow.comfort_fit ?? 68)),
    22,
    97
  );

  // Domain interest bonus nudges overall score honestly
  const interestDomains = wizardDraft.interestDomains || [];
  const domainBoost = meta && interestDomains.includes(meta.domain) ? 4 : 0;

  const overallScore = clamp(
    Math.round(comfortFit * 0.44 + hiringProbability * 0.44 + cosineFit * 0.12 + domainBoost),
    15,
    98
  );

  const weeklyHrs = clamp(Number(wizardDraft.weeklyHours) || 12, 3, 45);
  const rawWeeks = missing.length === 0 ? 1 : Math.max(2, Math.round((missing.length * 22) / weeklyHrs));
  const timeToReady = formatTimeToReady(rawWeeks);

  const radarMetrics = compute6AxisRadar(rawRow, meta, wizardDraft);
  const strengthDrivers = buildStrengthDrivers(rawRow, meta, wizardDraft);
  const frictionRisks = buildFrictionRisks(rawRow, meta, wizardDraft, currency);
  const roadmap = buildPersonalizedRoadmap(rawRow, meta, wizardDraft, rawWeeks);

  return {
    id: meta?.id || rawRow.job_title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    jobTitle: rawRow.job_title,
    domain: meta?.domain || 'Technology',
    summary: meta?.summary || '',
    overallScore,
    comfortFit,
    hiringProbability,
    cosineFit,
    quadrant: getQuadrantLabel(hiringProbability, comfortFit),
    timeToReadyWeeks: rawWeeks,
    timeToReady,
    competitionLevel: meta?.competition || 'Moderate',
    remoteFriendly: Boolean(meta?.remoteFriendly),
    entryFriendly: Boolean(meta?.entryFriendly),
    lowCoding: Boolean(meta?.lowCoding),
    salaryINR: meta?.salaryINR || { entry: [6, 11], mid: [12, 24], senior: [26, 48] },
    salaryUSD: meta?.salaryUSD || { entry: [80, 110], mid: [115, 160], senior: [165, 225] },
    requiredSkills: rawRow.required_skills
      ? rawRow.required_skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
    matchedSkills: matched,
    missingSkills: missing,
    strengthDrivers,
    frictionRisks,
    radarMetrics,
    roadmap,
    toughRealities: meta?.toughRealities || [],
  };
}

export function buildApsidalReport(predictions, wizardDraft = {}, options = {}) {
  const {
    currency = 'INR',
    engineLabel = 'Offline Scoring Engine',
    advisorAvailable = false,
    pinnedBenchmarkId = null,
    aiInsightSummary = '',
  } = options;

  const list = Array.isArray(predictions) ? predictions : [];
  const enrichedRoles = list.map((row) => enrichPredictionRow(row, wizardDraft, currency));

  if (enrichedRoles.length === 0) {
    return null;
  }

  const byOverall = [...enrichedRoles].sort((a, b) => b.overallScore - a.overallScore);
  const byComfort = [...enrichedRoles].sort((a, b) => b.comfortFit - a.comfortFit);
  const byHiring = [...enrichedRoles].sort((a, b) => b.hiringProbability - a.hiringProbability);

  const recommendedOrbit = byOverall[0];
  const highestComfortMatch = byComfort[0];
  const highestHiringMatch = byHiring[0];

  let divergenceNote = '';
  if (
    highestComfortMatch.jobTitle !== highestHiringMatch.jobTitle ||
    recommendedOrbit.jobTitle !== highestHiringMatch.jobTitle
  ) {
    divergenceNote = `${highestComfortMatch.jobTitle} scores highest on sustainable work-style Comfort (${highestComfortMatch.comfortFit}%), whereas ${highestHiringMatch.jobTitle} offers your strongest immediate Hiring Probability (${highestHiringMatch.hiringProbability}%) based on current matched proof.`;
  } else {
    divergenceNote = `${recommendedOrbit.jobTitle} aligns cleanly on both sustainability and immediate market hireability, placing it squarely in Peak Orbit.`;
  }

  let pinnedCareer = null;
  if (pinnedBenchmarkId) {
    pinnedCareer = CAREERS.find((c) => c.id === pinnedBenchmarkId) || null;
  }

  return {
    generatedAt: Date.now(),
    engineLabel,
    advisorAvailable,
    aiInsightSummary,
    currency,
    recommendedOrbit,
    highestComfortMatch,
    highestHiringMatch,
    divergenceNote,
    pinnedCareer,
    roles: byOverall,
    topFive: byOverall.slice(0, 5),
  };
}

export function simulateWhatIfOrbit(baseRole, simState = {}) {
  if (!baseRole) return null;

  const learnedSet = new Set(
    Array.isArray(simState.learnedMissingSkills)
      ? simState.learnedMissingSkills.map((s) => s.toLowerCase())
      : []
  );
  const addInternshipOrProject = Boolean(simState.addInternshipOrProject);
  const weeklyHours = clamp(Number(simState.weeklyHours) || 14, 3, 45);
  const relocationOpenness = simState.relocationOpenness || 'Open Within Country';

  const totalReqs = Math.max(1, baseRole.matchedSkills.length + baseRole.missingSkills.length);
  const remainingMissing = baseRole.missingSkills.filter((s) => !learnedSet.has(s.toLowerCase()));
  const learnedCount = baseRole.missingSkills.length - remainingMissing.length;

  const skillBoost = Math.round((learnedCount / totalReqs) * 40);
  const proofBoost = addInternshipOrProject ? 11 : 0;

  let geoBoost = 0;
  if (relocationOpenness === 'Open Globally') geoBoost = 4;
  else if (relocationOpenness === 'Open Within Country') geoBoost = 2;
  else if (relocationOpenness === 'Remote Only' && !baseRole.remoteFriendly) geoBoost = -4;

  const simulatedHiring = clamp(baseRole.hiringProbability + skillBoost + proofBoost + geoBoost, 12, 97);
  const simulatedComfort = clamp(
    baseRole.comfortFit + (learnedCount > 0 ? 2 : 0) + (relocationOpenness === 'Remote Only' && baseRole.remoteFriendly ? 3 : 0),
    22,
    97
  );

  const simulatedOverall = clamp(
    Math.round(simulatedComfort * 0.44 + simulatedHiring * 0.44 + baseRole.cosineFit * 0.12 + (learnedCount > 0 ? 2 : 0)),
    15,
    98
  );

  const simulatedWeeks =
    remainingMissing.length === 0
      ? 1
      : Math.max(2, Math.round((remainingMissing.length * 22) / weeklyHours));

  return {
    hiringProbability: simulatedHiring,
    comfortFit: simulatedComfort,
    overallScore: simulatedOverall,
    quadrant: getQuadrantLabel(simulatedHiring, simulatedComfort),
    timeToReadyWeeks: simulatedWeeks,
    timeToReady: formatTimeToReady(simulatedWeeks),
    remainingMissingSkills: remainingMissing,
    deltaHiring: simulatedHiring - baseRole.hiringProbability,
    deltaComfort: simulatedComfort - baseRole.comfortFit,
    deltaOverall: simulatedOverall - baseRole.overallScore,
  };
}

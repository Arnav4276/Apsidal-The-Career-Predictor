/**
 * Pure career prediction and CSV parsing logic for Apsidal.
 * Uses TF-IDF (matching scikit-learn TfidfVectorizer defaults) and Cosine Similarity.
 */

export function parseSkillsCsv(csvContent) {
  const lines = csvContent.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) return [];

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const fields = [];
    let current = '';
    let inQuotes = false;

    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      if (char === '"') {
        if (inQuotes && line[j + 1] === '"') {
          current += '"';
          j++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        fields.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    fields.push(current.trim());

    if (fields.length >= 2 && fields[0] && fields[1]) {
      rows.push({
        Job_Role: fields[0],
        Required_Skills: fields[1],
      });
    }
  }
  return rows;
}

export function extractUniqueSkills(jobs) {
  const skillSet = new Set();
  for (const job of jobs) {
    const parts = job.Required_Skills.split(',').map((s) => s.trim()).filter(Boolean);
    for (const skill of parts) {
      skillSet.add(skill);
    }
  }
  return Array.from(skillSet).sort((a, b) => a.localeCompare(b));
}

// Match scikit-learn TfidfVectorizer default token_pattern: (?u)\b\w\w+\b
export function tokenize(text) {
  return text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) || [];
}

export function computeTfidfCosineSimilarities(documents, userDocIndex) {
  const numDocs = documents.length;
  const tokenizedDocs = documents.map(tokenize);

  const df = new Map();
  for (const tokens of tokenizedDocs) {
    const uniqueTerms = new Set(tokens);
    for (const term of uniqueTerms) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }

  // Smooth IDF: log((N + 1) / (df + 1)) + 1
  const idf = new Map();
  for (const [term, count] of df.entries()) {
    idf.set(term, Math.log((numDocs + 1) / (count + 1)) + 1);
  }

  const vectors = tokenizedDocs.map((tokens) => {
    const tf = new Map();
    for (const term of tokens) {
      tf.set(term, (tf.get(term) || 0) + 1);
    }

    const vec = new Map();
    let normSq = 0;
    for (const [term, count] of tf.entries()) {
      const weight = count * (idf.get(term) || 0);
      if (weight > 0) {
        vec.set(term, weight);
        normSq += weight * weight;
      }
    }

    const norm = Math.sqrt(normSq);
    if (norm > 0) {
      for (const [term, weight] of vec.entries()) {
        vec.set(term, weight / norm);
      }
    }
    return vec;
  });

  const userVector = vectors[userDocIndex];
  const scores = [];
  for (let i = 0; i < userDocIndex; i++) {
    const jobVector = vectors[i];
    let dot = 0;
    for (const [term, weight] of userVector.entries()) {
      const jobWeight = jobVector.get(term);
      if (jobWeight !== undefined) {
        dot += weight * jobWeight;
      }
    }
    scores.push(dot);
  }

  return scores;
}

const PROFICIENCY_REPEAT = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

function computeDualAxisTelemetry(row, matched, missing, options = {}) {
  const { skillProficiencies = {}, wizardProfile = null } = options;
  const baseCosine = Math.round((row.Match_Score || 0) * 1000) / 10;

  if (!wizardProfile) {
    return {
      comfort_fit: null,
      hiring_probability: null,
      readiness_gap: null,
      friction_notes: [],
    };
  }

  const reqSkills = row.Required_Skills.split(',').map((s) => s.trim()).filter(Boolean);
  const coverageRatio = reqSkills.length > 0 ? matched.length / reqSkills.length : 0;

  // Advanced / Intermediate skills raise employability readiness
  let profBonus = 0;
  for (const skill of matched) {
    const lvl = skillProficiencies[skill] || 'Beginner';
    if (lvl === 'Advanced') profBonus += 5;
    else if (lvl === 'Intermediate') profBonus += 2.5;
  }

  const proofList = Array.isArray(wizardProfile.proofOfWork) ? wizardProfile.proofOfWork : [];
  const hasRealProof = proofList.filter((p) => p !== 'None yet');
  const proofBoost = Math.min(18, hasRealProof.length * 4.5);

  const expBoostMap = {
    'None yet': 0,
    '0–1 yr': 4,
    '1–3 yrs': 9,
    '3–5 yrs': 13,
    '5+ yrs': 16,
  };
  const expBoost = expBoostMap[wizardProfile.experienceLevel] ?? 2;

  const marketTierBoostMap = {
    'Major Metro / Tier-1': 4,
    'Remote Global': 3,
    Flexible: 4,
    'Tier-2/3 City': -3,
  };
  const relocationBoostMap = {
    'Open Globally': 3,
    'Open Within Country': 2,
    'Remote Only': 0,
    'Strict Local Only': -4,
  };
  const geoAdj =
    (marketTierBoostMap[wizardProfile.marketTier] ?? 0) +
    (relocationBoostMap[wizardProfile.relocation] ?? 0);

  const rawHiring = 22 + coverageRatio * 42 + Math.min(14, profBonus) + proofBoost + expBoost + geoAdj;
  const hiringProbability = Math.round(Math.min(96, Math.max(12, rawHiring)));

  // Comfort Fit reflects work-style + domain alignment + dealbreaker friction
  const roleText = `${row.Job_Role} ${row.Required_Skills}`.toLowerCase();
  const ws = wizardProfile.workStyle || {};
  let comfort = 68 + coverageRatio * 14;

  const isCodeHeavy = /(engineer|developer|architect|devops|mlops|compiler|systems|embedded|backend)/.test(roleText);
  const isPeopleHeavy = /(manager|product|marketing|sales|advocate|scrum|agile|hr|lead|writer)/.test(roleText);
  const isQuantHeavy = /(data|quant|statistics|math|ml|ai|analytics|risk|forecasting|research)/.test(roleText);
  const isDesignVisual = /(design|ux|ui|figma|graphic|3d|spatial|storytelling)/.test(roleText);

  if (isCodeHeavy && (ws.systemsPeople ?? 5) <= 4) comfort += 8;
  if (isCodeHeavy && (ws.systemsPeople ?? 5) >= 8) comfort -= 10;
  if (isPeopleHeavy && (ws.systemsPeople ?? 5) >= 6) comfort += 8;
  if (isQuantHeavy && (ws.creativeAnalytical ?? 5) >= 6) comfort += 6;
  if (isDesignVisual && (ws.creativeAnalytical ?? 5) <= 4) comfort += 9;

  const frictionNotes = [];
  const dealbreakers = new Set(wizardProfile.dealbreakers || []);
  if (dealbreakers.has('Coding all day') && isCodeHeavy) {
    comfort -= 14;
    frictionNotes.push('Heavy daily coding may clash with your stated preference.');
  }
  if (dealbreakers.has('Heavy advanced math') && /(quant|statistics|deep learning|machine learning|physics|math)/.test(roleText)) {
    comfort -= 12;
    frictionNotes.push('Role relies on quantitative/mathematical foundations.');
  }
  if (dealbreakers.has('24/7 on-call shifts') && /(sre|reliability|devops|soc|incident|cloud|security)/.test(roleText)) {
    comfort -= 11;
    frictionNotes.push('Production/security operations roles can involve on-call rotations.');
  }
  if (dealbreakers.has('Cold calling/sales') && /(sales|pre-sales|account)/.test(roleText)) {
    comfort -= 16;
    frictionNotes.push('Contains customer-facing sales expectations.');
  }

  const comfortFit = Math.round(Math.min(97, Math.max(28, comfort)));

  const weeklyHrs = Math.max(3, Number(wizardProfile.weeklyHours) || 12);
  const weeksEstimate = Math.max(2, Math.round((missing.length * 24) / weeklyHrs));
  const readinessGap =
    missing.length === 0
      ? 'Ready now'
      : weeksEstimate <= 6
        ? `${weeksEstimate}-Wk Gap`
        : `${Math.max(2, Math.round(weeksEstimate / 4))}-Mo Gap`;

  return {
    comfort_fit: comfortFit,
    hiring_probability: hiringProbability,
    readiness_gap: readinessGap,
    friction_notes: frictionNotes,
    cosine_fit: baseCosine,
  };
}

export function predictTopCareers(jobs, userSkillsInput, limit = 3, options = {}) {
  const userSkillsList = Array.isArray(userSkillsInput)
    ? userSkillsInput.filter((s) => typeof s === 'string' && s.trim().length > 0)
    : [];

  if (userSkillsList.length === 0) {
    return {
      status: 'error',
      message: 'Select at least one skill at periapsis to calculate your trajectory.',
    };
  }

  if (!Array.isArray(jobs) || jobs.length === 0) {
    return {
      status: 'error',
      message: 'Role dataset is unavailable.',
    };
  }

  const profMap = options.skillProficiencies || {};
  const weightedTerms = [];
  for (const skill of userSkillsList) {
    const repeat = PROFICIENCY_REPEAT[profMap[skill]] || 1;
    for (let i = 0; i < repeat; i++) {
      weightedTerms.push(skill);
    }
  }

  const userProfileString = weightedTerms.join(', ');
  const allData = jobs.map((job) => job.Required_Skills);
  allData.push(userProfileString);

  const similarityScores = computeTfidfCosineSimilarities(allData, allData.length - 1);

  const scoredJobs = jobs.map((job, idx) => ({
    ...job,
    Match_Score: similarityScores[idx] || 0,
  }));

  scoredJobs.sort((a, b) => b.Match_Score - a.Match_Score);
  const topMatches = scoredJobs.slice(0, limit);

  const userSkillsLower = new Set(userSkillsList.map((s) => s.trim().toLowerCase()));
  const recommendations = topMatches.map((row) => {
    const jobReqs = row.Required_Skills.split(',').map((s) => s.trim()).filter(Boolean);
    const matched = jobReqs.filter((s) => userSkillsLower.has(s.toLowerCase()));
    const missing = jobReqs.filter((s) => !userSkillsLower.has(s.toLowerCase()));
    const dualAxis = computeDualAxisTelemetry(row, matched, missing, options);
    return {
      job_title: row.Job_Role,
      match_percentage: Math.round(row.Match_Score * 1000) / 10,
      required_skills: row.Required_Skills,
      matched_skills: matched,
      missing_skills: missing,
      ...dualAxis,
    };
  });

  return {
    status: 'success',
    data: recommendations,
  };
}

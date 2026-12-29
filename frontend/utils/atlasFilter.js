/**
 * Pure filtering, currency formatting, and benchmark skill-fit calculation helpers
 * for Career Atlas and Saved Orbits.
 */

export function formatSalaryRange(career, currency = 'INR', level = 'entryToMid') {
  if (!career) return '';

  if (currency === 'USD') {
    const data = career.salaryUSD;
    if (!data) return '';
    if (level === 'entry') return `$${data.entry[0]}k – $${data.entry[1]}k`;
    if (level === 'mid') return `$${data.mid[0]}k – $${data.mid[1]}k`;
    if (level === 'senior') return `$${data.senior[0]}k – $${data.senior[1]}k`;
    return `$${data.entry[0]}k – $${data.mid[1]}k`;
  }

  const data = career.salaryINR;
  if (!data) return '';
  if (level === 'entry') return `₹${data.entry[0]}L – ₹${data.entry[1]}L`;
  if (level === 'mid') return `₹${data.mid[0]}L – ₹${data.mid[1]}L`;
  if (level === 'senior') return `₹${data.senior[0]}L – ₹${data.senior[1]}L`;
  return `₹${data.entry[0]}L – ₹${data.mid[1]}L`;
}

export function filterCareers(careers, { query = '', domain = 'All Domains', quickFilters = [] } = {}) {
  const normalizedQuery = query.trim().toLowerCase();
  const activeFlags = new Set(quickFilters);

  return careers.filter((career) => {
    if (domain && domain !== 'All Domains' && career.domain !== domain) {
      return false;
    }

    if (activeFlags.has('highDemand') && !career.highDemand) return false;
    if (activeFlags.has('entryFriendly') && !career.entryFriendly) return false;
    if (activeFlags.has('remoteFriendly') && !career.remoteFriendly) return false;
    if (activeFlags.has('lowCoding') && !career.lowCoding) return false;

    if (!normalizedQuery) return true;

    const haystack = [
      career.title,
      career.domain,
      career.summary,
      ...(career.coreSkills || []),
      ...(career.bonusSkills || []),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function evaluateBenchmarkFit(career, selectedSkillsIterable) {
  if (!career) return null;
  const selectedLower = new Set(
    Array.from(selectedSkillsIterable || []).map((s) => String(s).trim().toLowerCase())
  );

  const core = career.coreSkills || [];
  const bonus = career.bonusSkills || [];

  const matchedCore = core.filter((s) => selectedLower.has(s.toLowerCase()));
  const missingCore = core.filter((s) => !selectedLower.has(s.toLowerCase()));
  const matchedBonus = bonus.filter((s) => selectedLower.has(s.toLowerCase()));

  const coreWeight = core.length > 0 ? (matchedCore.length / core.length) * 80 : 0;
  const bonusWeight = bonus.length > 0 ? (matchedBonus.length / bonus.length) * 20 : 0;
  const rawPct = Math.round((coreWeight + bonusWeight) * 10) / 10;

  return {
    careerId: career.id,
    title: career.title,
    domain: career.domain,
    readinessPct: Math.min(100, rawPct),
    matchedCore,
    missingCore,
    matchedBonus,
  };
}

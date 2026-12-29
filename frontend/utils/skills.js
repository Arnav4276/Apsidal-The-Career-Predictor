/**
 * Pure skill filtering and formatting utilities shared by the Apsidal UI.
 */

export function filterSkills(skills, query) {
  const normalized = (query || '').trim().toLowerCase();
  if (!normalized) return skills;
  return skills.filter((skill) => skill.toLowerCase().includes(normalized));
}

export function mergeAndSortSkills(baseSkills, datasetSkills = []) {
  const seen = new Map();
  for (const skill of [...baseSkills, ...datasetSkills]) {
    const trimmed = typeof skill === 'string' ? skill.trim() : '';
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, trimmed);
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}

export function computeOrbitalEccentricity(selectedCount, topMatchPercentage = 0) {
  if (selectedCount <= 0) {
    return {
      periapsisSpeed: '0.0',
      apoapsisAlignment: '0.0',
      deltaV: 'Standby',
    };
  }
  const speed = Math.min(12.4, 3.2 + selectedCount * 0.75).toFixed(1);
  const alignment = topMatchPercentage > 0 ? topMatchPercentage.toFixed(1) : '--';
  const deltaV = topMatchPercentage > 0 ? `+${(100 - topMatchPercentage).toFixed(1)}% gap` : 'Ready';
  return {
    periapsisSpeed: speed,
    apoapsisAlignment: alignment,
    deltaV,
  };
}

/**
 * Apsidal Brand Logo Component (vanilla ES module for Apsidal).
 * Supports 'icon' and 'horizontal' (emblem + wordmark) variants using the shared static logo asset.
 */

export const APSIDAL_LOGO_SRC = '/assets/aistudio/apsidal-logo_3c380161.png';

export function renderApsidalSvg({ size = 34, className = '', decorative = false } = {}) {
  const altAttr = decorative ? 'alt="" aria-hidden="true"' : 'alt="Apsidal brand logo"';

  return `
    <img
      src="${APSIDAL_LOGO_SRC}"
      class="apsidal-logo-img ${className}"
      width="${size}"
      height="${size}"
      ${altAttr}
      decoding="async"
    />
  `;
}

export function renderApsidalLogo({ variant = 'horizontal', size = 34, className = '' } = {}) {
  if (variant === 'icon') {
    return `<span class="apsidal-logo apsidal-logo--icon ${className}">${renderApsidalSvg({ size, decorative: false })}</span>`;
  }

  return `
    <span class="apsidal-logo apsidal-logo--horizontal ${className}">
      ${renderApsidalSvg({ size, decorative: true })}
      <span class="apsidal-wordmark">APSIDAL</span>
    </span>
  `;
}

export function getApsidalFaviconDataUri() {
  return APSIDAL_LOGO_SRC;
}

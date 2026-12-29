/**
 * Pure orbital geometry, Keplerian stepping, and parallax math helpers
 * for the Apsidal background OrbitalCanvas.
 */

export function pointOnTiltedEllipse(cx, cy, rx, ry, tiltRad, angleRad) {
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const ex = rx * Math.cos(angleRad);
  const ey = ry * Math.sin(angleRad);
  return {
    x: cx + ex * cosT - ey * sinT,
    y: cy + ex * sinT + ey * cosT,
  };
}

export function lerpValue(current, target, factor) {
  return current + (target - current) * factor;
}

export function computeParallaxOffset(mouseXNorm, mouseYNorm, scrollY, depth) {
  const maxMouseShift = 22 * depth;
  const maxScrollShift = 0.08 * depth;
  return {
    dx: -mouseXNorm * maxMouseShift,
    dy: -mouseYNorm * maxMouseShift - scrollY * maxScrollShift,
  };
}

export function computeOrbitAngularSpeed(semiMajorAxis, baseRate = 0.00028) {
  // Keplerian-inspired falloff: larger orbits sweep slower (omega ~ a^-1.2)
  const safeAxis = Math.max(80, semiMajorAxis);
  return baseRate * Math.pow(320 / safeAxis, 1.2);
}

import {
  pointOnTiltedEllipse,
  lerpValue,
  computeParallaxOffset,
  computeOrbitAngularSpeed,
} from '../utils/orbitalMath.js';

function createSeededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mountOrbitalCanvas(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  let lastTime = performance.now();

  let targetMouseX = 0;
  let targetMouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let targetScrollY = window.scrollY || 0;
  let smoothScrollY = targetScrollY;

  const rng = createSeededRandom(4276);

  // Sparse, delicate starfield / telemetry points across 3 parallax layers
  const stars = Array.from({ length: 84 }, () => ({
    nx: rng(),
    ny: rng(),
    depth: 0.25 + rng() * 0.75,
    radius: 0.7 + rng() * 1.15,
    alpha: 0.14 + rng() * 0.32,
    isTelemetry: rng() > 0.84,
    phase: rng() * Math.PI * 2,
  }));

  // Large tilted elliptical orbital paths rotating at Keplerian-like speeds
  const orbits = [
    {
      cxNorm: 0.72,
      cyNorm: 0.32,
      rxScale: 0.38,
      ryScale: 0.16,
      tilt: -0.58,
      tiltSpeed: 0.000018,
      angle: 0.4,
      strokeAlpha: 0.1,
      accent: 'cyan',
      depth: 0.45,
    },
    {
      cxNorm: 0.64,
      cyNorm: 0.44,
      rxScale: 0.52,
      ryScale: 0.22,
      tilt: -0.46,
      tiltSpeed: -0.000011,
      angle: 2.3,
      strokeAlpha: 0.075,
      accent: 'indigo',
      depth: 0.3,
    },
    {
      cxNorm: 0.32,
      cyNorm: 0.72,
      rxScale: 0.46,
      ryScale: 0.18,
      tilt: 0.42,
      tiltSpeed: 0.000014,
      angle: 4.1,
      strokeAlpha: 0.07,
      accent: 'cyan',
      depth: 0.55,
    },
    {
      cxNorm: 0.5,
      cyNorm: 0.5,
      rxScale: 0.68,
      ryScale: 0.27,
      tilt: -0.32,
      tiltSpeed: 0.000007,
      angle: 1.2,
      strokeAlpha: 0.055,
      accent: 'slate',
      depth: 0.2,
    },
  ];

  // Occasional luminous apsidal trajectory arc sweeping between two orbital nodes
  const sweepArc = {
    progress: 0.15,
    active: true,
    cooldown: 0,
    fromOrbit: 0,
    toOrbit: 2,
  };

  const bgCanvas = document.createElement('canvas');
  const bgCtx = bgCanvas.getContext('2d');

  function renderOffscreenBackdrop() {
    if (!bgCtx || width === 0 || height === 0) return;
    bgCanvas.width = width;
    bgCanvas.height = height;

    const baseGrad = bgCtx.createLinearGradient(0, 0, 0, height);
    baseGrad.addColorStop(0, '#05070B');
    baseGrad.addColorStop(0.55, '#070B13');
    baseGrad.addColorStop(1, '#0A0E17');
    bgCtx.fillStyle = baseGrad;
    bgCtx.fillRect(0, 0, width, height);

    const cyanX = width * 0.76;
    const cyanY = height * 0.22;
    const cyanRad = Math.max(width, height) * 0.52;
    const cyanGlow = bgCtx.createRadialGradient(cyanX, cyanY, 0, cyanX, cyanY, cyanRad);
    cyanGlow.addColorStop(0, 'rgba(56, 189, 248, 0.055)');
    cyanGlow.addColorStop(0.5, 'rgba(56, 189, 248, 0.018)');
    cyanGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    bgCtx.fillStyle = cyanGlow;
    bgCtx.fillRect(0, 0, width, height);

    const indigoX = width * 0.22;
    const indigoY = height * 0.76;
    const indigoRad = Math.max(width, height) * 0.48;
    const indigoGlow = bgCtx.createRadialGradient(indigoX, indigoY, 0, indigoX, indigoY, indigoRad);
    indigoGlow.addColorStop(0, 'rgba(129, 140, 248, 0.048)');
    indigoGlow.addColorStop(0.5, 'rgba(129, 140, 248, 0.014)');
    indigoGlow.addColorStop(1, 'rgba(129, 140, 248, 0)');
    bgCtx.fillStyle = indigoGlow;
    bgCtx.fillRect(0, 0, width, height);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderOffscreenBackdrop();
    if (reducedMotion) {
      drawFrame(0);
    }
  }

  function handleMouseMove(event) {
    if (width === 0 || height === 0) return;
    targetMouseX = (event.clientX / width - 0.5) * 2;
    targetMouseY = (event.clientY / height - 0.5) * 2;
  }

  function handleScroll() {
    targetScrollY = window.scrollY || 0;
  }

  function handleMotionChange(event) {
    reducedMotion = event.matches;
    if (reducedMotion) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      drawFrame(0);
    } else {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function drawAmbientBackdrop() {
    if (bgCanvas.width > 0 && bgCanvas.height > 0) {
      ctx.drawImage(bgCanvas, 0, 0, width, height);
    }
  }

  function drawStarfield(timeSec) {
    for (const star of stars) {
      const { dx, dy } = computeParallaxOffset(smoothMouseX, smoothMouseY, smoothScrollY, star.depth);
      const x = ((star.nx * width + dx) % width + width) % width;
      const y = ((star.ny * height + dy) % height + height) % height;

      const shimmer = reducedMotion ? 1 : 0.8 + 0.2 * Math.sin(timeSec * 0.7 + star.phase);
      const alpha = star.alpha * shimmer;

      if (star.isTelemetry) {
        ctx.fillStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, star.radius + 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(241, 245, 249, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawOrbits(dtMs) {
    const baseSpan = Math.max(width, height);
    const orbitNodes = [];

    for (const orbit of orbits) {
      const rx = baseSpan * orbit.rxScale;
      const ry = baseSpan * orbit.ryScale;

      if (!reducedMotion && dtMs > 0) {
        const angularSpeed = computeOrbitAngularSpeed(rx);
        orbit.angle = (orbit.angle + angularSpeed * dtMs) % (Math.PI * 2);
        orbit.tilt += orbit.tiltSpeed * dtMs;
      }

      const { dx, dy } = computeParallaxOffset(smoothMouseX, smoothMouseY, smoothScrollY, orbit.depth);
      const cx = width * orbit.cxNorm + dx;
      const cy = height * orbit.cyNorm + dy;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(orbit.tilt);

      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      if (orbit.accent === 'cyan') {
        ctx.strokeStyle = `rgba(56, 189, 248, ${orbit.strokeAlpha})`;
      } else if (orbit.accent === 'indigo') {
        ctx.strokeStyle = `rgba(129, 140, 248, ${orbit.strokeAlpha})`;
      } else {
        ctx.strokeStyle = `rgba(148, 163, 184, ${orbit.strokeAlpha})`;
      }
      ctx.lineWidth = 1;
      ctx.stroke();

      // Subtle apsidal axis chord across primary cyan orbit
      if (orbit.accent === 'cyan') {
        ctx.beginPath();
        ctx.moveTo(-rx, 0);
        ctx.lineTo(rx, 0);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.045)';
        ctx.setLineDash([4, 8]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();

      // Compute current orbiting node coordinates in screen space
      const node = pointOnTiltedEllipse(cx, cy, rx, ry, orbit.tilt, orbit.angle);
      orbitNodes.push({ node, accent: orbit.accent });

      // Draw restrained orbital node
      const nodeColor =
        orbit.accent === 'indigo'
          ? 'rgba(129, 140, 248, 0.5)'
          : orbit.accent === 'cyan'
            ? 'rgba(56, 189, 248, 0.58)'
            : 'rgba(148, 163, 184, 0.35)';

      ctx.fillStyle = nodeColor;
      ctx.beginPath();
      ctx.arc(node.x, node.y, orbit.accent === 'cyan' ? 2.4 : 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Occasional luminous trajectory arc sweeping smoothly between two orbital nodes
    if (orbitNodes.length >= 3) {
      if (!reducedMotion && dtMs > 0) {
        if (sweepArc.active) {
          sweepArc.progress += dtMs * 0.00022;
          if (sweepArc.progress >= 1.15) {
            sweepArc.active = false;
            sweepArc.cooldown = 2600;
            sweepArc.fromOrbit = (sweepArc.fromOrbit + 1) % 3;
            sweepArc.toOrbit = (sweepArc.fromOrbit + 2) % 3;
          }
        } else {
          sweepArc.cooldown -= dtMs;
          if (sweepArc.cooldown <= 0) {
            sweepArc.active = true;
            sweepArc.progress = -0.15;
          }
        }
      }

      if (sweepArc.active) {
        const pStart = orbitNodes[sweepArc.fromOrbit].node;
        const pEnd = orbitNodes[sweepArc.toOrbit].node;
        const midX = (pStart.x + pEnd.x) / 2 - (pEnd.y - pStart.y) * 0.16;
        const midY = (pStart.y + pEnd.y) / 2 + (pEnd.x - pStart.x) * 0.16;

        // Faint full trajectory curve
        ctx.beginPath();
        ctx.moveTo(pStart.x, pStart.y);
        ctx.quadraticCurveTo(midX, midY, pEnd.x, pEnd.y);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.065)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Luminous traveling pulse along the arc
        const t = Math.max(0, Math.min(1, sweepArc.progress));
        const inv = 1 - t;
        const px = inv * inv * pStart.x + 2 * inv * t * midX + t * t * pEnd.x;
        const py = inv * inv * pStart.y + 2 * inv * t * midY + t * t * pEnd.y;

        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
        ctx.beginPath();
        ctx.arc(px, py, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawFrame(dtMs) {
    if (width === 0 || height === 0) return;
    smoothMouseX = lerpValue(smoothMouseX, targetMouseX, 0.06);
    smoothMouseY = lerpValue(smoothMouseY, targetMouseY, 0.06);
    smoothScrollY = lerpValue(smoothScrollY, targetScrollY, 0.1);

    drawAmbientBackdrop();
    drawStarfield(performance.now() * 0.001);
    drawOrbits(dtMs);
  }

  function tick(now) {
    const dtMs = now - lastTime;
    if (dtMs >= 32) {
      lastTime = now;
      if (!document.hidden && !document.body.classList.contains('drawer-open')) {
        drawFrame(Math.min(50, Math.max(0, dtMs)));
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('mousemove', handleMouseMove, { passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });
  motionQuery.addEventListener('change', handleMotionChange);

  if (reducedMotion) {
    drawFrame(0);
  } else {
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  return function destroy() {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('scroll', handleScroll);
    motionQuery.removeEventListener('change', handleMotionChange);
  };
}

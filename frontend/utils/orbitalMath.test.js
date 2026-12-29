import test from 'node:test';
import assert from 'node:assert/strict';
import {
  pointOnTiltedEllipse,
  lerpValue,
  computeParallaxOffset,
  computeOrbitAngularSpeed,
} from './orbitalMath.js';

test('pointOnTiltedEllipse computes exact periapsis and apoapsis coordinates for zero tilt', () => {
  const p0 = pointOnTiltedEllipse(100, 200, 50, 25, 0, 0);
  assert.ok(Math.abs(p0.x - 150) < 1e-6);
  assert.ok(Math.abs(p0.y - 200) < 1e-6);

  const p90 = pointOnTiltedEllipse(100, 200, 50, 25, 0, Math.PI / 2);
  assert.ok(Math.abs(p90.x - 100) < 1e-6);
  assert.ok(Math.abs(p90.y - 225) < 1e-6);
});

test('lerpValue smoothly interpolates toward target', () => {
  assert.equal(lerpValue(0, 10, 0.25), 2.5);
  assert.equal(lerpValue(10, 10, 0.5), 10);
});

test('computeParallaxOffset scales smoothly with depth and scroll', () => {
  const shallow = computeParallaxOffset(0.5, 0, 100, 0.2);
  const deep = computeParallaxOffset(0.5, 0, 100, 0.8);
  assert.ok(Math.abs(deep.dx) > Math.abs(shallow.dx));
  assert.ok(deep.dy < shallow.dy);
});

test('computeOrbitAngularSpeed decreases monotonically as semiMajorAxis grows', () => {
  const inner = computeOrbitAngularSpeed(200);
  const outer = computeOrbitAngularSpeed(500);
  assert.ok(inner > outer);
  assert.ok(outer > 0);
});

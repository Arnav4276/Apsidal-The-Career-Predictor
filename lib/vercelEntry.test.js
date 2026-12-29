import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../api/index.js';

test('api/index.js exports Express handler and restores rewritten __route paths for Vercel', async () => {
  assert.equal(typeof app, 'function');

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    const skillsRes = await fetch(`${baseUrl}/api/index?__route=/api/skills`);
    assert.equal(skillsRes.status, 200);
    const skillsJson = await skillsRes.json();
    assert.equal(skillsJson.status, 'success');
    assert.ok(skillsJson.totalRoles >= 130);
    assert.ok(Array.isArray(skillsJson.skills) && skillsJson.skills.length > 0);

    const statusRes = await fetch(`${baseUrl}/api/index?__route=/api/advisor/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = await statusRes.json();
    assert.equal(statusJson.status, 'success');

    const predictRes = await fetch(`${baseUrl}/api/index?__route=/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills: ['Python', 'SQL', 'Machine Learning'] }),
    });
    assert.equal(predictRes.status, 200);
    const predictJson = await predictRes.json();
    assert.equal(predictJson.status, 'success');
    assert.ok(Array.isArray(predictJson.data) && predictJson.data.length > 0);
    assert.equal(predictJson.data[0].job_title, 'Data Scientist');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

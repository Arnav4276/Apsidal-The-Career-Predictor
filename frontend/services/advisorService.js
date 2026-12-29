/**
 * Clean client service adapter for Apsidal AI Advisor (/api/advisor).
 * Can be swapped to an external backend endpoint without touching UI components.
 */

import { CLIENT_API_CONFIG } from '../config/apiConfig.js';

export async function fetchAdvisorStatus() {
  try {
    const res = await fetch(CLIENT_API_CONFIG.advisorStatusEndpoint);
    if (!res.ok) {
      return { available: false, engine: 'Offline Scoring Engine' };
    }
    const data = await res.json();
    return {
      available: Boolean(data.available),
      engine: data.engine || 'Offline Scoring Engine',
    };
  } catch {
    return { available: false, engine: 'Offline Scoring Engine' };
  }
}

export async function askApsidalAdvisor({ question, reportContext, history = [] }) {
  try {
    const res = await fetch(CLIENT_API_CONFIG.advisorChatEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, reportContext, history }),
    });
    const payload = await res.json();
    if (!res.ok || payload.status !== 'success') {
      return {
        ok: false,
        code: payload.code || 'ADVISOR_ERROR',
        message: payload.message || 'Unable to reach Apsidal Advisor.',
      };
    }
    return {
      ok: true,
      reply: payload.reply,
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Connection error while reaching Apsidal Advisor.',
    };
  }
}

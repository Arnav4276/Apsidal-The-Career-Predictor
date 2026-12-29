import { CLIENT_API_CONFIG } from '../config/apiConfig.js';

export function parseQuasarSseBlock(rawBlock) {
  const lines = String(rawBlock || '').split(/\r?\n/);
  let eventName = 'message';
  const dataLines = [];

  for (const line of lines) {
    if (line.startsWith('event:')) {
      eventName = line.slice(6).trim();
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trim());
    }
  }

  if (dataLines.length === 0) return null;
  const rawData = dataLines.join('\n');
  try {
    return { event: eventName, data: JSON.parse(rawData) };
  } catch {
    return { event: eventName, data: { text: rawData } };
  }
}

export async function askQuasarPopup({
  message,
  sessionId = 'apsidal-popup',
  contextSummary = '',
  onDelta = null,
  onStep = null,
} = {}) {
  try {
    const response = await fetch(CLIENT_API_CONFIG.quasarProxyEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        sessionId,
        contextSummary,
      }),
    });

    if (!response.ok || !response.body) {
      let errMsg = 'Unable to reach Quasar AI right now. You can open Live Quasar in a new tab.';
      try {
        const errJson = await response.json();
        if (errJson?.message) errMsg = errJson.message;
      } catch {
        // Fallback to generic message
      }
      return { ok: false, message: errMsg };
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulated = '';
    let streamError = '';

    const handleParsed = (parsed) => {
      if (!parsed) return;
      if (parsed.event === 'step' && parsed.data?.label && onStep) {
        onStep(String(parsed.data.label));
      } else if (parsed.event === 'delta' && typeof parsed.data?.text === 'string') {
        accumulated += parsed.data.text;
        if (onDelta) onDelta(accumulated);
      } else if (parsed.event === 'error' && parsed.data?.message) {
        streamError = String(parsed.data.message);
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() || '';
      for (const block of blocks) {
        handleParsed(parseQuasarSseBlock(block));
      }
    }

    if (buffer.trim()) {
      handleParsed(parseQuasarSseBlock(buffer));
    }

    if (streamError) {
      return { ok: false, message: streamError };
    }

    const reply = accumulated.trim();
    if (!reply) {
      return {
        ok: false,
        message: 'Quasar AI returned an empty response. Try again or open Live Quasar.',
      };
    }

    return { ok: true, reply };
  } catch {
    return {
      ok: false,
      message: 'Network error contacting Quasar AI. Try opening Live Quasar in a new tab.',
    };
  }
}

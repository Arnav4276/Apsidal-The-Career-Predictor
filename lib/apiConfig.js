/**
 * Centralized server-side AI & backend integration configuration for Apsidal.
 * API keys are strictly read from server environment variables (process.env.GEMINI_API_KEY)
 * and are never exposed to browser code.
 */

export const API_CONFIG = {
  // Recommended fast Gemini Flash model alias in this environment
  geminiModel: 'gemini-helium',
  synthesisTimeoutMs: 4500,
  scoringTimeoutMs: 5500,
  quasarChatUrl: 'https://quasar-theaichatbot.vercel.app/api/chat',
  quasarTimeoutMs: 25000,
  features: {
    enableGeminiPredictionScoring: true,
    enableGeminiReportSynthesis: true,
    enableGeminiAdvisor: true,
  },
  /**
   * Commented future integration endpoints for external ML microservices or hosted advisors:
   * customMlPredictUrl: process.env.CUSTOM_ML_API_URL || '', // e.g. 'https://ml.apsidal.internal/v1/predict'
   * customAdvisorUrl: process.env.CUSTOM_ADVISOR_URL || '',  // e.g. 'https://api.apsidal.internal/v1/advisor'
   */
};

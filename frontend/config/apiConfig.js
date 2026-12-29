/**
 * Centralized frontend client configuration & feature flags for Apsidal.
 * Never store or reference private API keys in browser code; all Gemini
 * requests route through server-side API endpoints.
 */

export const CLIENT_API_CONFIG = {
  displayModelName: 'gemini-helium',
  predictEndpoint: '/predict',
  skillsEndpoint: '/api/skills',
  advisorStatusEndpoint: '/api/advisor/status',
  advisorChatEndpoint: '/api/advisor',
  quasarProxyEndpoint: '/api/quasar',
  quasarAiUrl: 'https://quasar-theaichatbot.vercel.app/',
  features: {
    enableAdvisorDrawer: true,
    enableQuasarAssistant: true,
    enableWhatIfSimulator: true,
    enableLocalPersistence: true,
  },
  /**
   * Future external service endpoint placeholders:
   * customMlEndpoint: '',      // e.g., FastAPI / Python custom ML predictor gateway
   * cloudSyncEndpoint: '',     // e.g., PostgreSQL / Supabase / Cloud SQL user profile sync API
   */
};

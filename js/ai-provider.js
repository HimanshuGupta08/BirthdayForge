/* ═══════════════════════════════════════════
   BIRTHDAYFORGE — Unified AI Provider Router
   Routes generation requests to the selected
   provider (Gemini / OpenAI) behind one API.
═══════════════════════════════════════════ */

const AIProvider = (() => {

  const PROVIDERS = {
    gemini: {
      id: 'gemini',
      label: 'Google Gemini',
      icon: '✨',
      keyPlaceholder: 'AIzaSy...',
      keyHint: 'Free tier available.',
      keyLink: 'https://aistudio.google.com/app/apikey',
      keyLinkLabel: 'Get a free Gemini key →',
      storageKey: 'bf_gemini_key',
      models: [
        { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash (recommended)' },
      ],
    },
    openai: {
      id: 'openai',
      label: 'OpenAI',
      icon: '🤖',
      keyPlaceholder: 'sk-...',
      keyHint: 'Requires an OpenAI account with billing enabled.',
      keyLink: 'https://platform.openai.com/api-keys',
      keyLinkLabel: 'Get an OpenAI key →',
      storageKey: 'bf_openai_key',
      models: [
        { value: 'gpt-4o-mini', label: 'GPT-4o Mini (recommended)' },
        { value: 'gpt-4o',      label: 'GPT-4o (higher quality)' },
      ],
    },
  };

  /**
   * Generate a message using the chosen provider
   */
  async function generateMessage(providerId, params) {
    switch (providerId) {
      case 'gemini':
        return GeminiAPI.generateMessage(params);
      case 'openai':
        return OpenAIAPI.generateMessage(params);
      default:
        throw new Error(`Unknown AI provider: ${providerId}`);
    }
  }

  /**
   * Translate a raw provider error into a friendly message
   */
  function parseError(providerId, rawMsg) {
    const msg = rawMsg || '';

    if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
      return 'Network error. Check your internet connection.';
    }

    if (providerId === 'gemini') {
      if (msg.includes('API_KEY_INVALID') || msg.includes('401')) return 'Invalid Gemini API key.';
      if (msg.includes('QUOTA_EXCEEDED') || msg.includes('429')) return 'Gemini quota exceeded. Try again later.';
      if (msg.includes('SAFETY')) return 'Content flagged by safety filters. Try a different vibe.';
    }

    if (providerId === 'openai') {
      if (msg.includes('Incorrect API key') || msg.includes('401')) return 'Invalid OpenAI API key.';
      if (msg.includes('insufficient_quota') || msg.includes('429')) return 'OpenAI quota exceeded or rate-limited. Try again later.';
      if (msg.includes('model_not_found')) return 'Selected model unavailable for your account.';
    }

    return msg.slice(0, 100);
  }

  function getProvider(id) {
    return PROVIDERS[id] || null;
  }

  function getAllProviders() {
    return Object.values(PROVIDERS);
  }

  return { generateMessage, parseError, getProvider, getAllProviders };
})();

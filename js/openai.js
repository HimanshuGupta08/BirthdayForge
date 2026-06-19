/* ═══════════════════════════════════════════
   BIRTHDAYFORGE — OpenAI Integration
═══════════════════════════════════════════ */

const OpenAIAPI = (() => {

  const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

  function buildPrompt({ recipientName, senderName, vibe, relationship }) {
    const vibeDescriptions = {
      heartfelt:     'warm, sincere, deeply emotional and heartfelt',
      funny:         'witty, humorous, playful with a few gentle jokes',
      poetic:        'lyrical, poetic, with metaphors and beautiful imagery',
      short:         'concise, punchy, sweet — maximum 2-3 sentences',
      inspirational: 'uplifting, motivational, celebrating their potential and future',
      nostalgic:     'sentimental, nostalgic, celebrating shared memories and the journey',
    };

    const relationshipContexts = {
      friend:      'a close friend',
      partner:     'a romantic partner / lover',
      parent:      'a parent — deeply caring and grateful',
      sibling:     'a sibling — warm with a hint of playful teasing',
      colleague:   'a work colleague — professional yet warm',
      child:       'a child — full of wonder, pride, and parental love',
      grandparent: 'a grandparent — deeply loving and full of gratitude',
    };

    const vibeDesc = vibeDescriptions[vibe] || vibeDescriptions.heartfelt;
    const relDesc  = relationshipContexts[relationship] || 'someone special';

    return `Write a birthday message for ${recipientName} from ${senderName || 'a friend'}.

Tone: ${vibeDesc}
Relationship: ${relDesc}

Requirements:
- 3 to 5 sentences (unless "short" vibe)
- Do NOT use generic filler phrases like "on your special day" or "may all your dreams come true" — be specific and imaginative
- Do NOT include a greeting like "Happy Birthday" at the start — the card design handles that
- Do NOT add any sign-off — the sender name is shown separately
- Write in second person (you/your)
- Make it feel personal, genuine, and memorable

Return ONLY the message text with no extra commentary, quotes, or formatting.`;
  }

  /**
   * Generate a personalized birthday message using OpenAI
   */
  async function generateMessage({ recipientName, senderName, vibe, relationship, apiKey, model }) {
    const prompt = buildPrompt({ recipientName, senderName, vibe, relationship });

    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a thoughtful, creative birthday card writer.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.9,
        max_tokens: 300,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      const msg = err?.error?.message || `HTTP ${response.status}`;
      throw new Error(msg);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;

    if (!text) throw new Error('Empty response from OpenAI API');

    return text.trim();
  }

  return { generateMessage };
})();

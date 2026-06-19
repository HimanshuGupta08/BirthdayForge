/* ═══════════════════════════════════════════
   BIRTHDAYFORGE — Gemini AI Integration
═══════════════════════════════════════════ */

const GeminiAPI = (() => {

  const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

  /**
   * Generate a personalized birthday message using Gemini
   */
  async function generateMessage({ recipientName, senderName, vibe, relationship, apiKey }) {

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

    const prompt = `Write a birthday message for ${recipientName} from ${senderName || 'a friend'}.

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

    const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          topP: 0.95,
          maxOutputTokens: 300,
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      const msg = err?.error?.message || `HTTP ${response.status}`;
      throw new Error(msg);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) throw new Error('Empty response from Gemini API');

    return text.trim();
  }

  /**
   * Quick key validation — sends a minimal request
   */
  async function validateKey(apiKey) {
    try {
      const resp = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: 'Hi' }] }], generationConfig: { maxOutputTokens: 5 } }),
      });
      return resp.ok;
    } catch {
      return false;
    }
  }

  return { generateMessage, validateKey };
})();

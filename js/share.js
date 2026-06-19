/* ═══════════════════════════════════════════
   BIRTHDAYFORGE — Share & URL Module
═══════════════════════════════════════════ */

const ShareModule = (() => {

  /**
   * Encode card data into a URL hash string
   */
  function encodeCard(data) {
    const payload = {
      t:  data.templateId,
      r:  data.recipientName,
      s:  data.senderName || '',
      m:  data.message,
      cn: data.customNote || '',
      v:  '1', // version
    };
    const json    = JSON.stringify(payload);
    const encoded = btoa(unescape(encodeURIComponent(json)));
    return encoded;
  }

  /**
   * Decode card data from a URL hash string
   */
  function decodeCard(encoded) {
    try {
      const json    = decodeURIComponent(escape(atob(encoded)));
      const payload = JSON.parse(json);
      return {
        templateId:    payload.t,
        recipientName: payload.r,
        senderName:    payload.s || '',
        message:       payload.m,
        customNote:    payload.cn || '',
      };
    } catch (e) {
      return null;
    }
  }

  /**
   * Build full shareable URL
   */
  function buildShareUrl(data) {
    const encoded = encodeCard(data);
    const base    = window.location.href.split('#')[0].split('?')[0];
    return `${base}#card=${encoded}`;
  }

  /**
   * Parse current URL to extract card data
   */
  function parseUrl() {
    const hash = window.location.hash;
    if (!hash.startsWith('#card=')) return null;
    const encoded = hash.replace('#card=', '');
    return decodeCard(encoded);
  }

  /**
   * Copy text to clipboard
   */
  async function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity  = '0';
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }

  /**
   * Social share helpers
   */
  function shareWhatsApp(url, recipientName) {
    const text = encodeURIComponent(`🎂 I made a birthday card for ${recipientName}! Open it here: ${url}`);
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener');
  }

  function shareTwitter(url, recipientName) {
    const text = encodeURIComponent(`🎂 Made a special birthday card for ${recipientName}! ✨`);
    const link = encodeURIComponent(url);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${link}`, '_blank', 'noopener');
  }

  function shareEmail(url, recipientName) {
    const subject = encodeURIComponent(`Happy Birthday, ${recipientName}! 🎂`);
    const body    = encodeURIComponent(`Hey ${recipientName},\n\nI made you a special birthday card — open it here:\n${url}\n\n🎉 Hope it makes your day!`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }

  return { encodeCard, decodeCard, buildShareUrl, parseUrl, copyToClipboard, shareWhatsApp, shareTwitter, shareEmail };
})();

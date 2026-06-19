/* ═══════════════════════════════════════════
   BIRTHDAYFORGE — Card Renderer
═══════════════════════════════════════════ */

const CardRenderer = (() => {

  /**
   * Render a birthday card into a target element
   * @param {HTMLElement} container - Where to render
   * @param {object} data - Card data: { template, recipientName, senderName, message, customNote }
   */
  function render(container, data) {
    const { template, recipientName, senderName, message, customNote } = data;

    // Build decoration layers
    const decoEmojis = template.decorations
      .map((e, i) => {
        const positions = [
          { top: '8%',  left: '8%'  },
          { top: '8%',  right: '8%' },
          { bottom: '25%', left: '6%'  },
          { bottom: '25%', right: '6%' },
          { top: '42%', left: '4%'  },
          { top: '42%', right: '4%' },
        ];
        const pos = positions[i] || {};
        const posStr = Object.entries(pos).map(([k, v]) => `${k}:${v}`).join(';');
        return `<span class="card-deco" style="font-size:clamp(20px,3vw,32px);opacity:0.5;${posStr};animation:float ${4+i}s ease-in-out ${i*0.4}s infinite alternate;">${e}</span>`;
      }).join('');

    // Background emoji watermark
    const bgEmoji = `<span class="card-emoji-bg" style="top:50%;left:50%;transform:translate(-50%,-50%);font-size:180px;opacity:0.04;">${template.badge}</span>`;

    // Custom note section
    const customNoteHTML = customNote
      ? `<p class="card-custom-note">"${escapeHtml(customNote)}"</p>`
      : '';

    // From line
    const fromHTML = senderName
      ? `<p class="card-from">— With love, ${escapeHtml(senderName)}</p>`
      : '';

    container.innerHTML = `
      <div class="rendered-card ${template.theme}">
        ${bgEmoji}
        ${decoEmojis}
        <div class="card-badge">${template.badge}</div>
        <p class="card-to">Happy Birthday</p>
        <h2 class="card-name">${escapeHtml(recipientName)}</h2>
        <div class="card-divider"></div>
        <p class="card-message">${escapeHtml(message)}</p>
        ${customNoteHTML}
        ${fromHTML}
      </div>
    `;
  }

  /**
   * Same as render but returns an HTML string (for URL encoding preview)
   */
  function renderToString(data) {
    const div = document.createElement('div');
    render(div, data);
    return div.innerHTML;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  return { render, renderToString };
})();

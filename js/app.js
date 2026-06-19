/* ═══════════════════════════════════════════
   BIRTHDAYFORGE — Main App Controller
═══════════════════════════════════════════ */

(function () {
  'use strict';

  // ── STATE ──────────────────────────────────
  let state = {
    selectedTemplateId: null,
    messageMode: 'ai', // 'ai' | 'template'
    selectedTemplateMessage: null,
    generatedMessage: null,
    currentCardData: null,
    selectedProviderId: 'gemini',
  };

  // ── DOM REFS ───────────────────────────────
  const $ = id => document.getElementById(id);

  const els = {
    templatesGrid:       $('templatesGrid'),
    recipientName:       $('recipientName'),
    senderName:          $('senderName'),
    customNote:          $('customNote'),
    charCount:           $('charCount'),
    btnAI:               $('btnAI'),
    btnTemplate:         $('btnTemplate'),
    aiPanel:             $('aiPanel'),
    templatePanel:       $('templatePanel'),
    providerGroup:       $('providerGroup'),
    aiModel:             $('aiModel'),
    apiKey:              $('apiKey'),
    keyHint:             $('keyHint'),
    keyLink:             $('keyLink'),
    toggleKey:           $('toggleKey'),
    messageVibe:         $('messageVibe'),
    relationship:        $('relationship'),
    messagePicker:       $('messagePicker'),
    btnGenerate:         $('btnGenerate'),
    generateLabel:       $('generateLabel'),
    generateSpinner:     $('generateSpinner'),
    previewPlaceholder:  $('previewPlaceholder'),
    cardRender:          $('cardRender'),
    sharePanel:          $('sharePanel'),
    shareUrl:            $('shareUrl'),
    shareRecipient:      $('shareRecipient'),
    btnCopy:             $('btnCopy'),
    copyLabel:           $('copyLabel'),
    btnWhatsApp:         $('btnWhatsApp'),
    btnTwitter:          $('btnTwitter'),
    btnEmail:            $('btnEmail'),
    btnNewCard:          $('btnNewCard'),
    cardViewPage:        $('cardViewPage'),
    cvpCard:             $('cvpCard'),
    confettiContainer:   $('confettiContainer'),
  };

  // ── INIT ───────────────────────────────────
  function init() {
    // Check for shared card URL first
    const sharedCard = ShareModule.parseUrl();
    if (sharedCard) {
      showCardViewPage(sharedCard);
      return;
    }

    renderTemplateGrid();
    renderMessagePicker();
    renderProviderGroup();
    bindEvents();
    loadSavedKey();
    initHeroParticles();
  }

  // ── HERO PARTICLES ─────────────────────────
  function initHeroParticles() {
    const container = $('heroBg');
    if (!container) return;
    const colors = ['#c97aff33', '#7ac8ff33', '#ffb34733', '#ff6b6b33', '#4ade8033'];
    for (let i = 0; i < 12; i++) {
      const dot = document.createElement('div');
      dot.style.cssText = `
        position:absolute;
        width:${Math.random() * 300 + 100}px;
        height:${Math.random() * 300 + 100}px;
        border-radius:50%;
        background:${colors[Math.floor(Math.random()*colors.length)]};
        top:${Math.random()*100}%;left:${Math.random()*100}%;
        transform:translate(-50%,-50%);
        filter:blur(60px);
        animation:heroBlob ${Math.random()*10+8}s ease-in-out ${Math.random()*-10}s infinite alternate;
        pointer-events:none;
      `;
      container.appendChild(dot);
    }
    if (!document.querySelector('#heroBlobKeyframes')) {
      const style = document.createElement('style');
      style.id = 'heroBlobKeyframes';
      style.textContent = `@keyframes heroBlob{0%{transform:translate(-50%,-50%) scale(1)}100%{transform:translate(-50%,-50%) scale(1.3) translate(10%, 10%)}}`;
      document.head.appendChild(style);
    }
  }

  // ── TEMPLATE GRID ──────────────────────────
  function renderTemplateGrid() {
    els.templatesGrid.innerHTML = CARD_TEMPLATES.map(t => `
      <div class="template-card" data-id="${t.id}" title="${t.name}">
        <div class="template-card-inner" style="background:${t.previewBg};">
          <div style="font-size:36px;margin-bottom:8px;">${t.badge}</div>
          <div style="font-size:20px;letter-spacing:4px;margin-bottom:auto;">${t.decorations.slice(0,3).join(' ')}</div>
          <span class="template-name">${t.name}</span>
        </div>
        <span class="template-selected-badge">✓ Selected</span>
      </div>
    `).join('');

    els.templatesGrid.querySelectorAll('.template-card').forEach(card => {
      card.addEventListener('click', () => {
        selectTemplate(card.dataset.id);
        document.getElementById('create').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function selectTemplate(id) {
    state.selectedTemplateId = id;
    els.templatesGrid.querySelectorAll('.template-card').forEach(c => {
      c.classList.toggle('selected', c.dataset.id === id);
    });
    updateLivePreview();
  }

  // ── MESSAGE PICKER ─────────────────────────
  function renderMessagePicker() {
    els.messagePicker.innerHTML = TEMPLATE_MESSAGES.map((msg, i) => `
      <button class="message-option" data-index="${i}">${msg}</button>
    `).join('');

    els.messagePicker.querySelectorAll('.message-option').forEach(btn => {
      btn.addEventListener('click', () => {
        els.messagePicker.querySelectorAll('.message-option').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        state.selectedTemplateMessage = TEMPLATE_MESSAGES[parseInt(btn.dataset.index)];
        updateLivePreview();
      });
    });

    // Pre-select first
    els.messagePicker.querySelector('.message-option')?.click();
  }

  // ── PROVIDER SELECTOR ──────────────────────
  function renderProviderGroup() {
    const providers = AIProvider.getAllProviders();
    els.providerGroup.innerHTML = providers.map(p => `
      <button class="provider-btn ${p.id === state.selectedProviderId ? 'active' : ''}" data-id="${p.id}">
        <span class="provider-icon">${p.icon}</span> ${p.label}
      </button>
    `).join('');

    els.providerGroup.querySelectorAll('.provider-btn').forEach(btn => {
      btn.addEventListener('click', () => selectProvider(btn.dataset.id));
    });

    selectProvider(state.selectedProviderId);
  }

  function selectProvider(providerId) {
    state.selectedProviderId = providerId;
    const provider = AIProvider.getProvider(providerId);
    if (!provider) return;

    // Update button active states
    els.providerGroup.querySelectorAll('.provider-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.id === providerId);
    });

    // Populate model dropdown
    els.aiModel.innerHTML = provider.models.map(m =>
      `<option value="${m.value}">${m.label}</option>`
    ).join('');

    // Update key field placeholder + hint + link
    els.apiKey.placeholder = provider.keyPlaceholder;
    els.keyHint.firstChild.textContent = `Your key stays in your browser — never sent to our servers. ${provider.keyHint} `;
    els.keyLink.href = provider.keyLink;
    els.keyLink.textContent = provider.keyLinkLabel;

    // Load any saved key for this provider
    const saved = localStorage.getItem(provider.storageKey);
    els.apiKey.value = saved || '';
  }

  // ── BIND EVENTS ────────────────────────────
  function bindEvents() {
    // Mode toggle
    els.btnAI.addEventListener('click', () => setMode('ai'));
    els.btnTemplate.addEventListener('click', () => setMode('template'));

    // Key visibility toggle
    els.toggleKey.addEventListener('click', () => {
      const isHidden = els.apiKey.type === 'password';
      els.apiKey.type  = isHidden ? 'text' : 'password';
      els.toggleKey.textContent = isHidden ? '🙈' : '👁';
    });

    // Char counter
    els.customNote.addEventListener('input', () => {
      els.charCount.textContent = els.customNote.value.length;
    });

    // Live preview on input changes
    [els.recipientName, els.senderName, els.customNote].forEach(el => {
      el.addEventListener('input', updateLivePreview);
    });

    // Generate
    els.btnGenerate.addEventListener('click', handleGenerate);

    // Share actions
    els.btnCopy.addEventListener('click', handleCopy);
    els.btnWhatsApp.addEventListener('click', () => {
      if (state.currentCardData) {
        const url = ShareModule.buildShareUrl(state.currentCardData);
        ShareModule.shareWhatsApp(url, state.currentCardData.recipientName);
      }
    });
    els.btnTwitter.addEventListener('click', () => {
      if (state.currentCardData) {
        const url = ShareModule.buildShareUrl(state.currentCardData);
        ShareModule.shareTwitter(url, state.currentCardData.recipientName);
      }
    });
    els.btnEmail.addEventListener('click', () => {
      if (state.currentCardData) {
        const url = ShareModule.buildShareUrl(state.currentCardData);
        ShareModule.shareEmail(url, state.currentCardData.recipientName);
      }
    });
    els.btnNewCard.addEventListener('click', resetForm);

    // Save key to localStorage (provider-specific, NOT the card data)
    els.apiKey.addEventListener('change', () => {
      const provider = AIProvider.getProvider(state.selectedProviderId);
      if (provider && els.apiKey.value.trim()) {
        localStorage.setItem(provider.storageKey, els.apiKey.value.trim());
      }
    });
  }

  function setMode(mode) {
    state.messageMode = mode;
    els.btnAI.classList.toggle('active', mode === 'ai');
    els.btnTemplate.classList.toggle('active', mode === 'template');
    els.aiPanel.classList.toggle('hidden', mode !== 'ai');
    els.templatePanel.classList.toggle('hidden', mode !== 'template');
    updateLivePreview();
  }

  // ── LIVE PREVIEW ───────────────────────────
  function updateLivePreview() {
    const template = getSelectedTemplate();
    const name     = els.recipientName.value.trim();
    if (!template || !name) return;

    const message = state.messageMode === 'ai'
      ? (state.generatedMessage || '✨ AI will craft your message here...')
      : (state.selectedTemplateMessage || TEMPLATE_MESSAGES[0]);

    const data = {
      template,
      recipientName: name,
      senderName:    els.senderName.value.trim(),
      message,
      customNote:    els.customNote.value.trim(),
    };

    els.previewPlaceholder.classList.add('hidden');
    els.cardRender.classList.remove('hidden');
    CardRenderer.render(els.cardRender, data);
  }

  // ── GENERATE HANDLER ───────────────────────
  async function handleGenerate() {
    // Validate
    const recipientName = els.recipientName.value.trim();
    const senderName    = els.senderName.value.trim();

    if (!state.selectedTemplateId) {
      showToast('Please select a card template first 🎨', 'error');
      document.getElementById('templates').scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (!recipientName) {
      showFieldError(els.recipientName, "Please enter the recipient's name");
      return;
    }
    if (!senderName) {
      showFieldError(els.senderName, 'Please enter your name');
      return;
    }

    let message;

    if (state.messageMode === 'ai') {
      const provider = AIProvider.getProvider(state.selectedProviderId);
      const apiKey   = els.apiKey.value.trim();

      if (!apiKey) {
        showFieldError(els.apiKey, `Please enter your ${provider.label} API key`);
        return;
      }

      setGenerating(true);

      try {
        message = await AIProvider.generateMessage(state.selectedProviderId, {
          recipientName,
          senderName,
          vibe:         els.messageVibe.value,
          relationship: els.relationship.value,
          apiKey,
          model:        els.aiModel.value,
        });
        state.generatedMessage = message;
        localStorage.setItem(provider.storageKey, apiKey);
      } catch (err) {
        setGenerating(false);
        const userMsg = AIProvider.parseError(state.selectedProviderId, err.message);
        showToast(`${provider.label} Error: ${userMsg}`, 'error');
        return;
      }

    } else {
      message = state.selectedTemplateMessage || TEMPLATE_MESSAGES[0];
    }

    setGenerating(false);

    const template = getSelectedTemplate();
    const cardData = {
      templateId:    template.id,
      template,
      recipientName,
      senderName,
      message,
      customNote:    els.customNote.value.trim(),
    };

    state.currentCardData = cardData;

    // Render final card
    els.previewPlaceholder.classList.add('hidden');
    els.cardRender.classList.remove('hidden');
    CardRenderer.render(els.cardRender, cardData);

    // Build share URL and show share panel
    const shareUrl = ShareModule.buildShareUrl(cardData);
    els.shareUrl.value         = shareUrl;
    els.shareRecipient.textContent = recipientName;
    els.sharePanel.classList.remove('hidden');

    // Scroll to preview
    els.cardRender.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('Card generated! Share the link 🎉', 'success');
  }

  function setGenerating(on) {
    els.btnGenerate.disabled        = on;
    els.generateLabel.classList.toggle('hidden', on);
    els.generateSpinner.classList.toggle('hidden', !on);
  }

  // ── COPY HANDLER ───────────────────────────
  async function handleCopy() {
    const url = els.shareUrl.value;
    const ok  = await ShareModule.copyToClipboard(url);
    if (ok) {
      els.copyLabel.textContent = '✓ Copied!';
      els.btnCopy.classList.add('copied');
      setTimeout(() => {
        els.copyLabel.textContent = 'Copy';
        els.btnCopy.classList.remove('copied');
      }, 2000);
      showToast('Link copied to clipboard! 🔗', 'success');
    }
  }

  // ── RESET ──────────────────────────────────
  function resetForm() {
    state.selectedTemplateId      = null;
    state.generatedMessage        = null;
    state.currentCardData         = null;
    state.selectedTemplateMessage = null;

    els.recipientName.value = '';
    els.senderName.value    = '';
    els.customNote.value    = '';
    els.charCount.textContent = '0';
    els.sharePanel.classList.add('hidden');
    els.cardRender.classList.add('hidden');
    els.previewPlaceholder.classList.remove('hidden');

    els.templatesGrid.querySelectorAll('.template-card').forEach(c => c.classList.remove('selected'));
    renderMessagePicker();

    document.getElementById('templates').scrollIntoView({ behavior: 'smooth' });
  }

  // ── CARD VIEW PAGE (shared link) ───────────
  function showCardViewPage(cardData) {
    const template = CARD_TEMPLATES.find(t => t.id === cardData.templateId);
    if (!template) {
      showToast('This card link appears to be broken.', 'error');
      return;
    }

    cardData.template = template;

    // Hide main page
    document.querySelector('.site-header').style.display = 'none';
    document.querySelector('.hero').style.display        = 'none';
    document.querySelector('.section-templates').style.display = 'none';
    document.querySelector('.section-create').style.display    = 'none';
    document.querySelector('.site-footer').style.display       = 'none';

    // Show card view page
    els.cardViewPage.classList.remove('hidden');

    // Render card
    CardRenderer.render(els.cvpCard, cardData);

    // Fire confetti after a short delay
    setTimeout(() => launchConfetti(), 600);
  }

  // ── CONFETTI ───────────────────────────────
  function launchConfetti() {
    const colors  = ['#c97aff', '#7ac8ff', '#ffb347', '#ff6b6b', '#4ade80', '#ffd700', '#ff71ce'];
    const count   = 80;

    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size  = Math.random() * 10 + 6;
      const x     = Math.random() * 100;
      const delay = Math.random() * 3;
      const dur   = Math.random() * 3 + 2;

      piece.style.cssText = `
        left:${x}vw;
        width:${size}px; height:${size}px;
        background:${color};
        border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
        animation:confettiFall ${dur}s ${delay}s linear both;
      `;
      els.confettiContainer.appendChild(piece);
    }

    // Clean up after animation
    setTimeout(() => {
      els.confettiContainer.innerHTML = '';
    }, 6000);
  }

  // ── HELPERS ────────────────────────────────
  function getSelectedTemplate() {
    return CARD_TEMPLATES.find(t => t.id === state.selectedTemplateId) || null;
  }

  function loadSavedKey() {
    // Handled by selectProvider() during renderProviderGroup() init
  }

  function showFieldError(inputEl, msg) {
    inputEl.classList.add('error');
    inputEl.focus();
    showToast(msg, 'error');
    inputEl.addEventListener('input', () => inputEl.classList.remove('error'), { once: true });
  }

  function showToast(msg, type = '') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // ── BOOT ───────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

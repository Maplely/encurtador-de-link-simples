(function () {
  'use strict';

  const form       = document.getElementById('shortener-form');
  const input      = document.getElementById('url-input');
  const submitBtn  = document.getElementById('submit-btn');
  const errorMsg   = document.getElementById('url-error');
  const resultBox  = document.getElementById('result-box');
  const resultLink = document.getElementById('result-link');
  const resultOrig = document.getElementById('result-original');
  const copyBtn    = document.getElementById('copy-btn');
  const copySpan   = document.getElementById('copy-text-span'); // Novo: Alvo específico do texto do botão
  const histSec    = document.getElementById('history-section');
  const histList   = document.getElementById('history-list');
  const checkIcon  = document.getElementById('check-icon'); // Novo: Ícone de sucesso do input
  const btnIconScis= document.getElementById('btn-icon-scissors'); // Novo: Ícone de tesoura do botão

  const STORAGE_KEY = 'linkcurto_history';

  function loadHistory() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  }

  function saveHistory() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history)); }
    catch { /* quota exceeded */ }
  }

  let history = loadHistory();

  /* ── Helpers ──────────────────────────────────────────── */
  function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.add('visible');
    input.setAttribute('aria-invalid', 'true');
    checkIcon.style.display = 'none'; // Esconde o check verde se der erro
  }

  function clearError() {
    errorMsg.textContent = '';
    errorMsg.classList.remove('visible');
    input.removeAttribute('aria-invalid');
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.classList.toggle('loading', on);
    // Esconde a tesoura enquanto carrega para não misturar com o spinner
    if (btnIconScis) btnIconScis.style.display = on ? 'none' : 'inline-block';
  }

  function isValidUrl(str) {
    try {
      const u = new URL(str);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch { return false; }
  }

  /* ── Copy to clipboard ────────────────────────────────── */
  function copyToClipboard(text, btn, textSpan) {
    // textSpan é usado se for o botão principal, btn é usado se for os do histórico
    const targetEl = textSpan || btn; 
    
    navigator.clipboard.writeText(text).then(() => {
      targetEl.textContent = 'Copiado!';
      btn.classList.add('copied');
      btn.setAttribute('aria-label', 'Link copiado para a área de transferência');
      
      // Muda o ícone de copiar para check (se for o botão principal)
      if (btn.querySelector('[data-lucide]')) {
        btn.querySelector('[data-lucide]').setAttribute('data-lucide', 'check');
        if (window.lucide) window.lucide.createIcons();
      }

      setTimeout(() => {
        targetEl.textContent = 'Copiar';
        btn.classList.remove('copied');
        btn.setAttribute('aria-label', 'Copiar link encurtado');
        
        // Retorna o ícone original
        if (btn.querySelector('[data-lucide]')) {
          btn.querySelector('[data-lucide]').setAttribute('data-lucide', 'copy');
          if (window.lucide) window.lucide.createIcons();
        }
      }, 2000);
    }).catch(() => {
      // Fallback for browsers without clipboard API
      const el = document.createElement('textarea');
      el.value = text;
      el.style.cssText = 'position:fixed;opacity:0;';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      
      targetEl.textContent = 'Copiado!';
      btn.classList.add('copied');
      setTimeout(() => {
        targetEl.textContent = 'Copiar';
        btn.classList.remove('copied');
      }, 2000);
    });
  }

  /* ── History helpers ──────────────────────────────────── */
  function createHistoryItem(item) {
    const li = document.createElement('li');
    li.className = 'history-item';
    const code = item.shortUrl.split('/').pop();

    li.innerHTML =
      '<div class="history-item-info">' +
        '<a class="history-short" href="' + item.shortUrl + '" target="_blank" rel="noopener noreferrer">' +
          'localhost:3000/' + escapeHtml(code) +
        '</a>' +
        '<p class="history-original" title="' + escapeHtml(item.originalUrl) + '">' +
          escapeHtml(truncate(item.originalUrl, 55)) +
        '</p>' +
      '</div>' +
      '<button type="button" class="btn-copy" aria-label="Copiar ' + escapeHtml(item.shortUrl) + '">Copiar</button>';

    li.querySelector('.btn-copy').addEventListener('click', function () {
      copyToClipboard(item.shortUrl, this, null);
    });

    return li;
  }

  function renderHistory() {
    history.forEach(function (item) {
      histList.appendChild(createHistoryItem(item));
    });
  }

  if (history.length > 0) {
    histSec.classList.add('visible');
    renderHistory();
  }

  function addHistory(shortUrl, originalUrl) {
    history.unshift({ shortUrl, originalUrl });
    if (history.length > 5) history.pop();
    saveHistory();

    histSec.classList.add('visible');

    const li = createHistoryItem({ shortUrl, originalUrl });
    histList.prepend(li);

    if (histList.children.length > 5) {
      histList.lastElementChild.remove();
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function truncate(str, max) {
    return str.length > max ? str.slice(0, max) + '…' : str;
  }

  /* ── Form submit ──────────────────────────────────────── */
  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    clearError();

    const url = input.value.trim();

    if (!url) {
      showError('Por favor, cole um endereço antes de encurtar.');
      input.focus();
      return;
    }

    if (!isValidUrl(url)) {
      showError('Endereço inválido. Use o formato https://exemplo.com/...');
      input.focus();
      return;
    }

    setLoading(true);
    resultBox.classList.remove('visible');
    checkIcon.style.display = 'none'; // Reseta o check durante o envio

    try {
      const res = await fetch('/encurtar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });

      const data = await res.json();

      if (!res.ok) {
        showError(data.erro || 'Erro ao encurtar o link. Tente novamente.');
        return;
      }

      const shortUrl = data.link_encurtado;

      resultLink.href = shortUrl;
      resultLink.textContent = shortUrl;
      resultLink.removeAttribute('aria-label');
      resultOrig.textContent = truncate(url, 60);
      resultOrig.title = url;
      resultBox.classList.add('visible');

      copySpan.textContent = 'Copiar'; // Modifica apenas o <span>, preservando o ícone
      copyBtn.classList.remove('copied');

      addHistory(shortUrl, url);

      // Limpa o input e foca no link gerado
      input.value = '';
      resultLink.focus();
      
      // O input foi esvaziado, então o check não deve aparecer
      checkIcon.style.display = 'none'; 

    } catch (err) {
      showError('Sem conexão com o servidor. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  });

  /* ── Copy button ──────────────────────────────────────── */
  copyBtn.addEventListener('click', function() {
    copyToClipboard(resultLink.href, copyBtn, copySpan);
  });

  /* ── Clear error & show check icon on input ───────────── */
  input.addEventListener('input', function() {
    if (errorMsg.classList.contains('visible')) clearError();
    
    // Lógica para mostrar/esconder o check-icon dinamicamente
    const currentVal = input.value.trim();
    if (currentVal.length > 0 && isValidUrl(currentVal)) {
      checkIcon.style.display = 'block';
    } else {
      checkIcon.style.display = 'none';
    }
  });
})();
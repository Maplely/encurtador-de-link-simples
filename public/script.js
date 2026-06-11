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
  const histSec    = document.getElementById('history-section');
  const histList   = document.getElementById('history-list');

  const history = [];

  /* ── Helpers ──────────────────────────────────────────── */
  function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.add('visible');
    input.setAttribute('aria-invalid', 'true');
  }

  function clearError() {
    errorMsg.textContent = '';
    errorMsg.classList.remove('visible');
    input.removeAttribute('aria-invalid');
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.classList.toggle('loading', on);
  }

  function isValidUrl(str) {
    try {
      const u = new URL(str);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch { return false; }
  }

  /* ── Copy to clipboard ────────────────────────────────── */
  function copyToClipboard(text, btn) {
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = 'Copiado!';
      btn.classList.add('copied');
      btn.setAttribute('aria-label', 'Link copiado para a área de transferência');
      setTimeout(() => {
        btn.textContent = 'Copiar';
        btn.classList.remove('copied');
        btn.setAttribute('aria-label', 'Copiar link encurtado');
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
      btn.textContent = 'Copiado!';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = 'Copiar';
        btn.classList.remove('copied');
      }, 2000);
    });
  }

  /* ── Add to session history ───────────────────────────── */
  function addHistory(shortUrl, originalUrl) {
    history.unshift({ shortUrl, originalUrl });
    if (history.length > 5) history.pop();

    histSec.classList.add('visible');
    histList.innerHTML = '';

    history.forEach(function(item) {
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

      li.querySelector('.btn-copy').addEventListener('click', function() {
        copyToClipboard(item.shortUrl, this);
      });

      histList.appendChild(li);
    });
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
      resultOrig.textContent = truncate(url, 60);
      resultOrig.title = url;
      resultBox.classList.add('visible');

      copyBtn.textContent = 'Copiar';
      copyBtn.classList.remove('copied');

      addHistory(shortUrl, url);

      input.value = '';
      resultLink.focus();

    } catch (err) {
      showError('Sem conexão com o servidor. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  });

  /* ── Copy button ──────────────────────────────────────── */
  copyBtn.addEventListener('click', function() {
    copyToClipboard(resultLink.href, copyBtn);
  });

  /* ── Clear error on input ─────────────────────────────── */
  input.addEventListener('input', function() {
    if (errorMsg.classList.contains('visible')) clearError();
  });
})();

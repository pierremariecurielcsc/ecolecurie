(function () {
  'use strict';

  // 1. Sélecteur de langue (sans attribut onchange inline)
  const langSelect = document.getElementById('lang-select');
  if (langSelect) {
    langSelect.addEventListener('change', function (e) {
      const target = e.target && e.target.value;
      if (target && target.startsWith('/')) {
        window.location.href = target;
      }
    });
  }

  // 2. Suggestion discrète de langue (zéro cookie, zéro localStorage, zéro redirection forcée)
  const banner = document.getElementById('lang-banner');
  if (!banner) return;

  const currentLang = banner.dataset.currentLang || 'fr';
  if (currentLang !== 'fr') return;

  const rawLang = (navigator.language || '').slice(0, 2).toLowerCase();
  if (!rawLang || rawLang === 'fr') return;

  const dataNode = document.getElementById('lang-suggestions-data');
  if (!dataNode) return;

  let suggestions;
  try {
    suggestions = JSON.parse(dataNode.textContent || '{}');
  } catch {
    return;
  }

  const match = suggestions[rawLang];
  if (!match || !match.url || !match.url.startsWith('/')) return;

  const textEl = document.getElementById('lang-banner-text');
  const linkEl = document.getElementById('lang-banner-link');
  const closeEl = document.getElementById('lang-banner-close');
  if (!textEl || !linkEl || !closeEl) return;

  textEl.textContent = match.text;
  linkEl.textContent = match.btn;
  linkEl.setAttribute('href', match.url);
  banner.classList.add('is-visible');

  closeEl.addEventListener('click', function () {
    banner.classList.remove('is-visible');
  });
})();

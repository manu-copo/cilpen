const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const submenuToggles = document.querySelectorAll('.nav-toggle');
const allLinks = document.querySelectorAll('a[href^="#"]');
const sections = document.querySelectorAll('.page-section');
const mainContent = document.querySelector('.main-content');
const mobileHeader = document.getElementById('mobileHeader');
let lastScrollY = window.scrollY || window.pageYOffset || 0;

function syncMobileMenuState(isOpen) {
  if (!sidebar) return;
  sidebar.classList.toggle('open', isOpen);
  if (menuToggle) menuToggle.setAttribute('aria-expanded', String(isOpen));
  if (mobileHeader) mobileHeader.classList.toggle('menu-is-open', isOpen);
}

function setActiveSubmenu(parentItem, open) {
  document.querySelectorAll('.has-submenu').forEach(item => {
    const toggle = item.querySelector('.nav-toggle');
    const isTarget = item === parentItem;
    item.classList.toggle('open', isTarget ? open : false);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(isTarget ? open : false));
      toggle.classList.toggle('active', isTarget ? open : false);
    }
  });
}

function scrollToTopClean() {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  if (mainContent) mainContent.scrollTop = 0;
}

function showScreen(hash) {
  const cleanHash = hash ? hash.replace('#', '') : 'introduccion';
  let targetElement = document.getElementById(cleanHash);

  if (!targetElement) {
    if (cleanHash.startsWith('voz-')) {
      targetElement = document.getElementById('voz-y-tono');
    } else {
      targetElement = document.getElementById('introduccion');
    }
  }

  if (!targetElement) return;

  const targetSection = targetElement.classList.contains('page-section')
    ? targetElement
    : targetElement.closest('.page-section');

  if (!targetSection) return;

  const wasAlreadyActive = targetSection.classList.contains('active-section');

  sections.forEach(sec => sec.classList.remove('active-section'));
  targetSection.classList.add('active-section');

  allLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${cleanHash}`);
  });

  submenuToggles.forEach(btn => {
    const btnTarget = btn.dataset.target || (btn.getAttribute('href') || '').replace('#', '');
    const isThisSection = btnTarget === targetSection.id;
    btn.classList.toggle('active', isThisSection);
    if (isThisSection) {
      const parentSub = btn.closest('.has-submenu');
      if (parentSub && !parentSub.classList.contains('open')) {
        setActiveSubmenu(parentSub, true);
      }
    }
  });

  if (targetElement === targetSection) {
    scrollToTopClean();
  } else {
    const scrollToSubTarget = () => {
      const offset = 28;
      const topPos = targetElement.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({
        top: Math.max(0, topPos),
        behavior: wasAlreadyActive ? 'smooth' : 'instant'
      });
    };

    if (wasAlreadyActive) {
      scrollToSubTarget();
    } else {
      requestAnimationFrame(() => {
        requestAnimationFrame(scrollToSubTarget);
      });
    }
  }

  syncMobileMenuState(false);
}

if (menuToggle && sidebar) {
  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = !sidebar.classList.contains('open');
    syncMobileMenuState(willOpen);
  });
}

submenuToggles.forEach(button => {
  button.addEventListener('click', (e) => {
    e.preventDefault();

    const parentItem = button.closest('.has-submenu');
    const targetId = button.dataset.target || (button.getAttribute('href') || '').replace('#', '');

    if (parentItem) {
      const willOpen = !parentItem.classList.contains('open');
      setActiveSubmenu(parentItem, willOpen);

      if (willOpen && targetId) {
        history.replaceState(null, '', `#${targetId}`);
        showScreen(`#${targetId}`);
        scrollToTopClean();
      }
      return;
    }

    if (targetId) {
      history.replaceState(null, '', `#${targetId}`);
      showScreen(`#${targetId}`);
      scrollToTopClean();
    }
  });
});

allLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      history.replaceState(null, '', href);
      showScreen(href);
    }
  });
});

window.addEventListener('scroll', () => {
  if (window.innerWidth > 768 || !mobileHeader) return;

  const currentScrollY = window.scrollY || window.pageYOffset || 0;

  if (sidebar && sidebar.classList.contains('open')) {
    mobileHeader.classList.add('is-visible');
    lastScrollY = currentScrollY;
    return;
  }

  if (currentScrollY > lastScrollY && currentScrollY > 10) {
    mobileHeader.classList.add('is-visible');
  } else if (currentScrollY < lastScrollY) {
    mobileHeader.classList.remove('is-visible');
  }

  lastScrollY = currentScrollY <= 0 ? 0 : currentScrollY;
}, { passive: true });

window.addEventListener('hashchange', () => showScreen(window.location.hash));
window.addEventListener('DOMContentLoaded', () => showScreen(window.location.hash));

// Opcional: si tienes valores exactos de tu tabla para un porcentaje, agrégalos aquí.
// Si no están aquí, se calculan automáticamente desde el RGB base hacia blanco.
const COLOR_PRESETS = {
  'azul-cilpen': {
    100: { hex: '004876', rgb: '00 72 118', cmyk: '100 83 30 00' }
  },
  'verde-cilpen': {
    100: { hex: '6ABF4B', rgb: '106 191 75', cmyk: '55 0 88 0' }
  }
};

function parseRgbTuple(rgbStr) {
  const parts = (rgbStr || '').trim().split(/\s+/).map(Number);
  return parts.length >= 3 && parts.every(n => !Number.isNaN(n)) ? parts : [0, 72, 118];
}

function rgbToHex(r, g, b) {
  return [r, g, b]
    .map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0').toUpperCase())
    .join('');
}

function formatRgbDisplay(r, g, b) {
  return [r, g, b].map(v => String(Math.round(v)).padStart(2, '0')).join(' ');
}

function isLightColor(r, g, b) {
  // Luminancia relativa aproximada para cambiar texto a oscuro si el tono es muy claro
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.68;
}

function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

document.querySelectorAll('.color-card[data-base-rgb]').forEach(card => {
  const colorKey = card.dataset.colorKey || '';
  const baseName = card.dataset.baseName || 'Color';
  const [baseR, baseG, baseB] = parseRgbTuple(card.dataset.baseRgb);
  const baseHex = (card.dataset.baseHex || rgbToHex(baseR, baseG, baseB)).replace(/^#/, '');
  const baseCmyk = card.dataset.baseCmyk || '';

  const surface = card.querySelector('.color-card-surface');
  const titleEl = card.querySelector('[data-color-title]');
  const hexEl = card.querySelector('[data-spec-hex]');
  const rgbEl = card.querySelector('[data-spec-rgb]');
  const cmykEl = card.querySelector('[data-spec-cmyk]');
  const pctButtons = card.querySelectorAll('.color-pct-btn[data-pct]');
  const copyBtn = card.querySelector('[data-copy-hex]');

  let currentHex = baseHex;

  function applyPercentage(pct) {
    const ratio = Math.max(0, Math.min(100, Number(pct))) / 100;
    const preset = (COLOR_PRESETS[colorKey] && COLOR_PRESETS[colorKey][pct]) || null;

    let r = Math.round(255 - (255 - baseR) * ratio);
    let g = Math.round(255 - (255 - baseG) * ratio);
    let b = Math.round(255 - (255 - baseB) * ratio);

    if (pct === 100) {
      r = baseR;
      g = baseG;
      b = baseB;
    }

    const hex = preset && preset.hex ? preset.hex.replace(/^#/, '').toUpperCase() : rgbToHex(r, g, b);
    const rgbDisplay = preset && preset.rgb ? preset.rgb : formatRgbDisplay(r, g, b);
    const cmykDisplay = preset && preset.cmyk
      ? preset.cmyk
      : (baseCmyk ? `${baseCmyk} (${pct}%)` : '');

    currentHex = hex;

    if (surface) {
      surface.style.backgroundColor = `#${hex}`;
      surface.classList.toggle('is-light-bg', isLightColor(r, g, b));
    }
    if (titleEl) {
      titleEl.textContent = pct === 100 ? baseName : `${baseName} ${pct}%`;
    }
    if (hexEl) hexEl.textContent = hex;
    if (rgbEl) rgbEl.textContent = rgbDisplay;
    if (cmykEl && cmykDisplay) cmykEl.textContent = cmykDisplay;

    pctButtons.forEach(btn => {
      const isSelected = Number(btn.dataset.pct) === Number(pct);
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  pctButtons.forEach(btn => {
    btn.addEventListener('click', () => applyPercentage(btn.dataset.pct));
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const textToCopy = `#${currentHex}`;
      copyTextToClipboard(textToCopy).then(() => {
        const originalText = 'Copiar HEX';
        copyBtn.textContent = `Copiado ${textToCopy}`;
        copyBtn.classList.add('is-copied');
        clearTimeout(copyBtn._timer);
        copyBtn._timer = setTimeout(() => {
          copyBtn.textContent = originalText;
          copyBtn.classList.remove('is-copied');
        }, 1600);
      });
    });
  }

  applyPercentage(100);
});

// === Jerarquías tipográficas dinámicas con proporción áurea (1.618) ===
(() => {
  const PHI = 1.618;
  const inputEl = document.getElementById('baseParagraphPt');
  const hierarchyList = document.getElementById('typeHierarchyScale');
  const stepButtons = document.querySelectorAll('.type-step-btn[data-step]');

  if (!inputEl || !hierarchyList) return;

  // Redondeo solicitado: .01-.49 hacia abajo, .50-.99 hacia arriba
  function roundGolden(value) {
    return Math.floor(value + 0.5);
  }

  function updateHierarchy(rawPt) {
    const min = Number(inputEl.min) || 8;
    const max = Number(inputEl.max) || 24;
    let pSize = parseInt(rawPt, 10);

    if (Number.isNaN(pSize)) {
      pSize = 12;
    }
    pSize = Math.max(min, Math.min(max, pSize));

    const h3Size = roundGolden(pSize * PHI);
    const h2Size = roundGolden(h3Size * PHI);
    const h1Size = roundGolden(h2Size * PHI);
    const smallSize = Math.max(1, roundGolden(pSize / PHI));

    const sizesByTag = {
      h1: h1Size,
      h2: h2Size,
      h3: h3Size,
      p: pSize,
      small: smallSize
    };

    Object.entries(sizesByTag).forEach(([tag, sizePt]) => {
      const row = hierarchyList.querySelector(`.type-hierarchy-row[data-tag="${tag}"]`);
      if (!row) return;

      const sampleEl = row.querySelector('[data-sample-text]');
      const sizeValEl = row.querySelector('[data-size-pt]');

      // Solo se modifica visualmente la segunda columna y el número de Tamaño (pt) en la tercera
      if (sampleEl) {
        sampleEl.style.fontSize = `${sizePt}pt`;
      }
      if (sizeValEl) {
        sizeValEl.textContent = String(sizePt);
      }
    });

    return pSize;
  }

  inputEl.addEventListener('input', () => {
    if (inputEl.value === '') return;
    updateHierarchy(inputEl.value);
  });

  inputEl.addEventListener('change', () => {
    inputEl.value = String(updateHierarchy(inputEl.value));
  });

  stepButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.step) || 0;
      const current = updateHierarchy(inputEl.value);
      const nextVal = updateHierarchy(current + delta);
      inputEl.value = String(nextVal);
    });
  });

  inputEl.value = String(updateHierarchy(inputEl.value));
})();
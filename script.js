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

const colorCards = document.querySelectorAll('.color-card[data-hex]');

function copyHexText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopyText(text));
  }
  return Promise.resolve(fallbackCopyText(text));
}

function fallbackCopyText(text) {
  const tempInput = document.createElement('textarea');
  tempInput.value = text;
  tempInput.setAttribute('readonly', '');
  tempInput.style.position = 'fixed';
  tempInput.style.opacity = '0';
  document.body.appendChild(tempInput);
  tempInput.select();
  document.execCommand('copy');
  document.body.removeChild(tempInput);
}

colorCards.forEach(card => {
  const triggerCopy = () => {
    const hexValue = card.dataset.hex;
    if (!hexValue) return;

    copyHexText(hexValue).then(() => {
      const badge = card.querySelector('.color-copy-badge');
      if (badge) {
        badge.textContent = `Copiado ${hexValue}`;
      }
      card.classList.add('is-copied');
      clearTimeout(card._copyTimeout);
      card._copyTimeout = setTimeout(() => {
        card.classList.remove('is-copied');
      }, 1600);
    });
  };

  card.addEventListener('click', triggerCopy);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerCopy();
    }
  });
});
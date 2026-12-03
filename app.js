document.querySelector('#year').textContent = new Date().getFullYear();

const header = document.querySelector('.header');
function updateHeader() {
  header.classList.toggle('is-scrolled', window.scrollY > 0);
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('pageshow', updateHeader);

const hero = document.querySelector('.editorial-hero');
const whatsapp = document.querySelector('.whatsapp-float');

function setWhatsAppVisibility(pastHero) {
  whatsapp.classList.toggle('is-visible', pastHero);
  whatsapp.toggleAttribute('inert', !pastHero);
}

if ('IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver(([entry]) => {
    setWhatsAppVisibility(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
  });
  heroObserver.observe(hero);
} else {
  const updateWhatsApp = () => setWhatsAppVisibility(hero.getBoundingClientRect().bottom <= 0);
  updateWhatsApp();
  window.addEventListener('scroll', updateWhatsApp, { passive: true });
  window.addEventListener('resize', updateWhatsApp);
}

const mobileMenu = document.querySelector('.mobile-menu');
mobileMenu.querySelector('nav').addEventListener('click', event => {
  if (event.target.closest('a')) mobileMenu.open = false;
});
mobileMenu.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !mobileMenu.open) return;
  mobileMenu.open = false;
  mobileMenu.querySelector('summary').focus();
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const headlineStagger = 80;
const headlineThreshold = 0.2;

function prepareHeadline(heading) {
  const original = document.createElement('span');
  original.className = 'es-original';
  original.textContent = heading.innerText.replace(/\s+/g, ' ').trim();

  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  let index = 0;

  for (const node of textNodes) {
    const fragment = document.createDocumentFragment();
    for (const token of node.textContent.split(/(\s+)/u)) {
      if (!token || /^\s+$/u.test(token)) {
        fragment.append(token);
        continue;
      }
      const word = document.createElement('span');
      word.className = 'es-word';
      word.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      text.textContent = token;
      text.style.transitionDelay = `${index++ * headlineStagger}ms`;
      word.append(text);
      fragment.append(word);
    }
    node.replaceWith(fragment);
  }
  heading.prepend(original);
  heading.classList.add('es-text-rise');
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const headlineObserver = new IntersectionObserver((entries, observer) => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio < headlineThreshold) continue;
      target.classList.add('is-visible');
      observer.unobserve(target);
    }
  }, { threshold: headlineThreshold });
  document.querySelectorAll('h1, h2').forEach(heading => {
    prepareHeadline(heading);
    headlineObserver.observe(heading);
  });
}

(() => {
  if (window.__blurRevealInstalled) return;
  window.__blurRevealInstalled = true;

  const selector = '.blur-reveal';
  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          target.classList.add('br-visible');
          currentObserver.unobserve(target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    : null;

  function register(element) {
    if (element.dataset.brRegistered) return;
    element.dataset.brRegistered = '1';
    if (reducedMotion.matches || !observer) return;
    element.classList.add('br-pending');
    observer.observe(element);
  }

  function scan(root) {
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1 && root.matches(selector)) register(root);
    root.querySelectorAll(selector).forEach(register);
  }

  function start() {
    scan(document);
    if (!('MutationObserver' in window)) return;
    new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(scan));
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();

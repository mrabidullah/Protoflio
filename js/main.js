const body = document.body;
const navLinks = document.querySelectorAll('.nav-link');
const navBurger = document.getElementById('navBurger');
const navMenu = document.getElementById('navLinks');
const themeToggle = document.getElementById('themeToggle');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const backToTop = document.getElementById('backToTop');
const yearNode = document.getElementById('year');
if (yearNode) yearNode.textContent = new Date().getFullYear();

const typingText = document.getElementById('typingText');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (typingText && !reduceMotion) {
  const phrases = ['reliable Django applications', 'Python backend systems', 'REST API development'];
  let phraseIndex = 0;
  let characterIndex = phrases[0].length;
  let deleting = true;
  let started = false;
  const tick = () => {
    const phrase = phrases[phraseIndex];
    characterIndex += deleting ? -1 : 1;
    typingText.textContent = phrase.slice(0, characterIndex);
    let delay = deleting ? 34 : 62;
    if (characterIndex <= 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 350;
    } else if (characterIndex >= phrase.length) {
      deleting = true;
      delay = 1450;
    }
    window.setTimeout(tick, delay);
  };
  const startTyping = () => {
    if (started) return;
    started = true;
    window.setTimeout(tick, 1800);
  };
  if (document.documentElement.classList.contains('intro-done')) startTyping();
  else window.addEventListener('hero:reveal', startTyping, { once: true });
}

let storedTheme = null;
try { storedTheme = localStorage.getItem('portfolio-theme'); } catch (_) {}
if (storedTheme === 'light') {
  body.classList.add('light');
  themeToggle?.setAttribute('aria-pressed', 'true');
}
if (themeColorMeta) themeColorMeta.content = body.classList.contains('light') ? '#f4f1ea' : '#050606';
themeToggle?.addEventListener('click', () => {
  const isLight = body.classList.toggle('light');
  try { localStorage.setItem('portfolio-theme', isLight ? 'light' : 'dark'); } catch (_) {}
  if (themeColorMeta) themeColorMeta.content = isLight ? '#f4f1ea' : '#050606';
  themeToggle.setAttribute('aria-pressed', String(isLight));
});

if (navBurger && navMenu) {
  const closeMenu = () => {
    navMenu.classList.remove('open');
    navBurger.setAttribute('aria-expanded', 'false');
    navBurger.setAttribute('aria-label', 'Open menu');
  };
  navBurger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navBurger.setAttribute('aria-expanded', String(isOpen));
    navBurger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });
  navLinks.forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', event => {
    if (!navMenu.contains(event.target) && !navBurger.contains(event.target)) closeMenu();
  });
}

const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
filterButtons.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  filterButtons.forEach(item => item.classList.toggle('active', item === button));
  projectCards.forEach(card => card.classList.toggle('hidden', filter !== 'all' && card.dataset.cat !== filter));
}));

const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
contactForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  const data = new FormData(contactForm);
  const name = String(data.get('name') || '').trim();
  const email = String(data.get('email') || '').trim();
  const subject = String(data.get('subject') || '').trim();
  const message = String(data.get('message') || '').trim();
  const bodyText = `Name: ${name}\nEmail: ${email}\n\n${message}`;
  if (formStatus) formStatus.textContent = 'Opening your email app. The message is not sent until you send it there.';
  window.location.href = `mailto:mrabidullah37@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
});

// Small perspective tilt on hover-capable screens; it stays off on touch and reduced-motion devices.
const hoverMotion = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (hoverMotion && !reduceMotion) {
  document.querySelectorAll('.skill-card,.service-card,.project-card,.repo-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.transform = `perspective(900px) rotateX(${-y * 2.8}deg) rotateY(${x * 3.2}deg) translateY(-3px)`;
    }, { passive: true });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

const sections = [...document.querySelectorAll('section[id]')];
const navWrap = document.getElementById('navbar');
let scrollTick = false;
const onScroll = () => {
  if (scrollTick) return;
  scrollTick = true;
  requestAnimationFrame(() => {
    const marker = window.scrollY + 190;
    let currentSection = sections[0];
    sections.forEach(section => { if (section.offsetTop <= marker) currentSection = section; });
    navLinks.forEach(link => {
      const target = link.getAttribute('href');
      const active = target === `#${currentSection?.id}` ||
        (target === '#film' && currentSection?.id === 'home' && window.scrollY > 170);
      link.classList.toggle('active', active);
    });
    navWrap?.classList.toggle('scrolled', window.scrollY > 30);
    backToTop?.classList.toggle('visible', window.scrollY > 420);
    const progress = document.getElementById('scrollProgress');
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (progress) progress.style.transform = `scaleX(${maxScroll ? window.scrollY / maxScroll : 0})`;
    scrollTick = false;
  });
};
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('load', onScroll);
onScroll();
backToTop?.querySelector('button')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

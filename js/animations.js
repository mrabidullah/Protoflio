(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealTargets = document.querySelectorAll(
    '.nav .brand, .nav-links .nav-link, .nav-actions > *, .hero-kicker, .hero-title, .hero-subtitle, .hero-typing, .hero-desc, .hero-stack, .hero-cta .btn, .hero-stats .stat, .section .eyebrow, .section .section-title, .section .section-sub, .about-visual, .about-copy > p, .about-points li, .about-contact-row .ac-item, .skill-card, .service-card, .project-card, .repo-card, .timeline-item, .edu-card, .lang-row, .lang-tags .lang-tag, .contact-info > *, .contact-form, .footer-inner, .footer-bottom'
  );

  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const heroCopy = document.getElementById('heroCopy');
  heroCopy?.classList.add('hero-motion-ready');
  revealTargets.forEach(target => target.setAttribute('data-motion', ''));
  const mediaTargets = document.querySelectorAll('.about-photo img, .project-image, .project-thumb img, .hero-photo');
  mediaTargets.forEach(image => {
    image.setAttribute('data-motion', 'media');
  });
  const groupedTargets = document.querySelectorAll(
    '.nav-links, .nav-actions, .hero-copy, .hero-stats, .skills-grid, .services-grid, .projects-grid, .repo-grid, .edu-grid, .timeline, .about-points, .about-contact-row, .lang-tags'
  );
  groupedTargets.forEach(group => {
    const items = group.matches('.nav-links') ? group.querySelectorAll('.nav-link') : group.children;
    Array.from(items).forEach((item, index) => {
      item.style.setProperty('--reveal-delay', `${Math.min(index * 65, 325)}ms`);
    });
  });

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach(target => observer.observe(target));
  mediaTargets.forEach(target => observer.observe(target));
  document.documentElement.classList.add('motion-ready');
  reducedMotion.addEventListener?.('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    revealTargets.forEach(target => target.classList.add('is-visible'));
    document.documentElement.classList.remove('motion-ready');
  });
})();

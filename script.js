(() => {
  const config = window.SITE_CONFIG || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = (value = "") => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

  // Keep contact and social links consistent throughout the page.
  document.querySelectorAll('a[href^="tel:"]').forEach(a => a.href = `tel:${config.phoneLink || "+16789275844"}`);
  document.querySelectorAll('.social-links a').forEach(a => {
    if (a.textContent.toLowerCase().includes('instagram')) a.href = config.instagram || a.href;
    if (a.textContent.toLowerCase().includes('facebook')) a.href = config.facebook || a.href;
  });
  document.querySelectorAll('.footer-social a').forEach((a, i) => a.href = i === 0 ? (config.instagram || a.href) : (config.facebook || a.href));
  const emailLink = $('.footer-nav a[href^="mailto:"]');
  if (emailLink && config.email) emailLink.href = `mailto:${config.email}`;
  $('#year').textContent = new Date().getFullYear();

  // Product cards: paste each Square Payment Link URL into config.js.
  const productGrid = $('#product-grid');
  (config.products || []).forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card reveal';
    const purchase = product.squareUrl
      ? `<a class="product-buy" href="${esc(product.squareUrl)}" target="_blank" rel="noopener">Purchase through Square ↗</a>`
      : `<a class="product-buy" href="mailto:${esc(config.email || 'hello@example.com')}?subject=${encodeURIComponent('Inquiry about ' + product.title)}">Ask about this piece ↗</a>`;
    card.innerHTML = `
      <div class="product-image"><img src="${esc(product.image)}" alt="${esc(product.title)}" loading="lazy"><span class="product-status">${esc(product.status || 'Available')}</span></div>
      <div class="product-meta"><span>${esc(product.category || 'Original artwork')}</span><span>Original work</span></div>
      <div class="product-title-row"><h3>${esc(product.title)}</h3><strong>${esc(product.price || 'Contact for price')}</strong></div>
      <p class="product-description">${esc(product.description || '')}</p>${purchase}`;
    productGrid.appendChild(card);
  });

  // Seamless duplicated marquee for continuous motion.
  const marquee = $('#artwork-marquee');
  const marqueeItems = config.marqueeImages || [];
  [...marqueeItems, ...marqueeItems].forEach(item => {
    const figure = document.createElement('figure');
    figure.className = 'marquee-item';
    figure.innerHTML = `<img src="${esc(item.image)}" alt="${esc(item.alt || 'Artwork')}" loading="lazy">`;
    marquee.appendChild(figure);
  });

  const socialGrid = $('#social-grid');
  (config.socialPosts || []).forEach(post => {
    const tile = document.createElement('a');
    tile.className = 'social-tile';
    tile.href = config.instagram || '#';
    tile.target = '_blank'; tile.rel = 'noopener';
    tile.innerHTML = `<img src="${esc(post.image)}" alt="${esc(post.alt || '')}" loading="lazy"><span>${esc(post.caption || '')}</span>`;
    socialGrid.appendChild(tile);
  });

  // Scroll reveals. The page remains readable if IntersectionObserver is unavailable.
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    revealEls.forEach(el => observer.observe(el));
  } else revealEls.forEach(el => el.classList.add('is-visible'));

  // Scroll-linked textile scene. Native scrolling stays in control; motion is only decorative.
  const textileScene = $('#textile-story');
  if (textileScene && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;
    const updateTextileScene = () => {
      const rect = textileScene.getBoundingClientRect();
      const travel = textileScene.offsetHeight - window.innerHeight;
      const progress = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
      textileScene.style.setProperty('--story-progress', progress.toFixed(4));
      ticking = false;
    };
    const requestTextileUpdate = () => {
      if (!ticking) { window.requestAnimationFrame(updateTextileScene); ticking = true; }
    };
    window.addEventListener('scroll', requestTextileUpdate, { passive: true });
    window.addEventListener('resize', requestTextileUpdate);
    updateTextileScene();
  }

  // Mobile navigation.
  const menuButton = $('.menu-toggle');
  const nav = $('.main-nav');
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false');
  }));
})();

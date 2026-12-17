
(() => {
  // NAVIGATION
  const button = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');

  if (button && nav) {
    const close = () => {
      nav.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', 'Open navigation');
    };

    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute(
        'aria-label',
        open ? 'Close navigation' : 'Open navigation'
      );
      nav.classList.toggle('open', open);
    });

    nav.querySelectorAll('a').forEach(link =>
      link.addEventListener('click', close)
    );

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') close();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 680) close();
    });
  }

  // FOOTER YEAR
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // SETTINGS
  const DEFAULT_PAYMENT_LINK =
    'https://buy.stripe.com/test_9B6bJ10cl0Ed8Fxdkq1Jm00';

  const escapeHTML = value =>
    String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);

  const safePaymentLink = value => {
    const candidate = String(value || '').trim();
    if (!candidate) return DEFAULT_PAYMENT_LINK;

    try {
      const url = new URL(candidate, window.location.href);
      return ['https:', 'http:'].includes(url.protocol)
        ? url.href
        : DEFAULT_PAYMENT_LINK;
    } catch {
      return DEFAULT_PAYMENT_LINK;
    }
  };

  const money = value => {
    if (value === '' || value == null) return '';

    const amount = Number(value);
    return Number.isFinite(amount) && amount >= 0
      ? new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 2
        }).format(amount)
      : '';
  };
  const getProductImage = product => {
  const image = product.photo || product.image || '';

  if (!image) return '';

  // Make GitHub Pages paths relative to the repository.
  return image.startsWith('/assets/')
    ? image.slice(1)
    : image;
};

  const getProductName = product =>
    product.name || product.title || 'Available work';

  // MARQUEE: CMS PRODUCT PHOTOS ONLY
  const initializeMarquee = products => {
    const marquee = document.getElementById('artwork-marquee');
    if (!marquee) return;

    const images = (products || [])
      .filter(product => product && getProductImage(product))
      .map(product => ({
        image: getProductImage(product),
        alt: `${getProductName(product)} by Kenneth Zakee`
      }));

    if (!images.length) {
      marquee.innerHTML = '';
      console.warn('Marquee: No CMS product photos found.');
      return;
    }

    const trackImages = [...images, ...images];

    marquee.innerHTML = trackImages.map((item, index) => `
      <figure class="marquee-item">
        <img
          src="${escapeHTML(item.image)}"
          alt="${escapeHTML(item.alt)}"
          loading="${index < images.length ? 'eager' : 'lazy'}"
          onerror="console.error('Marquee image failed:', this.src)"
        >
      </figure>
    `).join('');

    console.log(`Marquee loaded ${images.length} CMS product photos.`);
  };

  // PRODUCT GRID
  const renderProducts = products => {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    const validProducts = (products || []).filter(product =>
      product && getProductImage(product)
    );

    if (!validProducts.length) {
      grid.innerHTML = `
        <p class="shop-empty">
          New work is being prepared. Please check back soon.
        </p>
      `;
      return;
    }

    grid.innerHTML = validProducts.map(product => {
      const name = getProductName(product);
      const photo = getProductImage(product);
      const price = money(product.price);
      const description = String(product.description || '').trim();
      const paymentLink = safePaymentLink(product.payment_link);

      return `
        <article class="product-card">
          <div class="product-image">
            <img
              src="${escapeHTML(photo)}"
              alt="${escapeHTML(name)}"
              loading="lazy"
            >
          </div>

          <div class="product-meta">
            <span>Original work</span>
            <span>Available</span>
          </div>

          <div class="product-title-row">
            <h3>${escapeHTML(name)}</h3>
            ${price ? `<strong>${escapeHTML(price)}</strong>` : ''}
          </div>

          ${description
            ? `<p class="product-description">${escapeHTML(description)}</p>`
            : ''
          }

          <a
            class="product-buy"
            href="${escapeHTML(paymentLink)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            Purchase ↗
          </a>
        </article>
      `;
    }).join('');
  };

  // LOAD CMS PRODUCTS
  fetch('content/products.json', { cache: 'no-store' })
    .then(response => {
      if (!response.ok) {
        throw new Error(`Product data unavailable (${response.status})`);
      }
      return response.json();
    })
    .then(data => {
      const products = Array.isArray(data)
        ? data
        : data.products || [];

      renderProducts(products);
      initializeMarquee(products);
    })
    .catch(error => {
      console.error('Could not load CMS products:', error);

      renderProducts([]);
      initializeMarquee([]);
    });
})();

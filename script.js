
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
      link.addEventListener('click', () => {
        close();
        const target = link.hash
          ? document.getElementById(decodeURIComponent(link.hash.slice(1)))
          : null;
        if (target) {
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }
      })
    );

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        close();
        button.focus();
      }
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
  const normalizeProductImage = image => {
    const path = typeof image === 'string'
      ? image
      : image && typeof image === 'object'
        ? image.photo || image.image || image.url || ''
        : '';

    if (!path) return '';

    // Make GitHub Pages paths relative to the repository.
    return path.startsWith('/assets/')
      ? path.slice(1)
      : path;
  };

  const getProductImages = product => [
    product.photo,
    product.image,
    ...(Array.isArray(product.photos) ? product.photos : []),
    ...(Array.isArray(product.images) ? product.images : [])
  ]
    .map(normalizeProductImage)
    .filter((image, index, images) => image && images.indexOf(image) === index);

  const getProductImage = product => getProductImages(product)[0] || '';

  const getProductName = product =>
    product.name || product.title || 'Available work';

  // MARQUEE: CMS PRODUCT PHOTOS ONLY
  const initializeMarquee = products => {
    const marquee = document.getElementById('artwork-marquee');
    if (!marquee) return;

    let animationToggle = marquee.parentElement.querySelector('.marquee-toggle');
    if (!animationToggle) {
      animationToggle = document.createElement('button');
      animationToggle.className = 'marquee-toggle';
      animationToggle.type = 'button';
      animationToggle.textContent = 'Pause animations';
      animationToggle.setAttribute('aria-pressed', 'false');
      animationToggle.addEventListener('click', () => {
        const paused = document.documentElement.classList.toggle('animations-paused');
        animationToggle.setAttribute('aria-pressed', String(paused));
        animationToggle.textContent = paused ? 'Resume animations' : 'Pause animations';
      });
      marquee.parentElement.insertBefore(animationToggle, marquee);
    }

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
      <figure class="marquee-item"${index >= images.length ? ' aria-hidden="true"' : ''}>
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

  let lightboxProducts = [];

  const setupProductLightbox = grid => {
    const viewer = document.createElement('dialog');
    viewer.className = 'product-lightbox';
    viewer.setAttribute('aria-label', 'Product photo viewer');
    viewer.setAttribute('aria-describedby', 'product-lightbox-caption product-lightbox-count');
    viewer.innerHTML = `
      <button class="product-lightbox-close" type="button" aria-label="Close gallery">×</button>
      <button class="product-lightbox-previous" type="button" aria-label="Previous photo">‹</button>
      <figure class="product-lightbox-figure">
        <div class="product-lightbox-stage">
          <img class="product-lightbox-image" alt="">
        </div>
        <figcaption class="product-lightbox-caption" id="product-lightbox-caption"></figcaption>
      </figure>
      <button class="product-lightbox-next" type="button" aria-label="Next photo">›</button>
      <span class="product-lightbox-count" id="product-lightbox-count" aria-live="polite"></span>
      <span class="product-lightbox-hint">Pinch to zoom · swipe to browse</span>
    `;
    document.body.append(viewer);

    const image = viewer.querySelector('.product-lightbox-image');
    const stage = viewer.querySelector('.product-lightbox-stage');
    const caption = viewer.querySelector('.product-lightbox-caption');
    const count = viewer.querySelector('.product-lightbox-count');
    const previous = viewer.querySelector('.product-lightbox-previous');
    const next = viewer.querySelector('.product-lightbox-next');
    let currentProduct = 0;
    let currentPhoto = 0;
    const pointers = new Map();
    let gestureStart;
    let pinchStartDistance = 0;
    let pinchStartScale = 1;
    let scale = 1;
    let panX = 0;
    let panY = 0;
    let hasPinched = false;
    let opener;

    const applyImageTransform = () => {
      const maxPanX = Math.max(0, image.clientWidth * (scale - 1) / 2);
      const maxPanY = Math.max(0, image.clientHeight * (scale - 1) / 2);
      panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
      panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
      image.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;
    };

    const resetImageTransform = () => {
      scale = 1;
      panX = 0;
      panY = 0;
      gestureStart = null;
      applyImageTransform();
    };

    const stepPhoto = direction => {
      const images = getProductImages(lightboxProducts[currentProduct]);
      if (images.length < 2) return;
      currentPhoto = (currentPhoto + direction + images.length) % images.length;
      showPhoto();
    };

    const showPhoto = () => {
      const product = lightboxProducts[currentProduct];
      const images = getProductImages(product);
      const name = getProductName(product);

      image.src = images[currentPhoto];
      image.alt = name;
      caption.textContent = name;
      count.textContent = `${currentPhoto + 1} / ${images.length}`;
      previous.hidden = images.length < 2;
      next.hidden = images.length < 2;
      resetImageTransform();
    };

    const close = () => viewer.close();

    grid.addEventListener('click', event => {
      const trigger = event.target instanceof Element
        ? event.target.closest('.gallery-open')
        : null;
      if (!trigger || !grid.contains(trigger)) return;

      const productIndex = Number(trigger.dataset.product);
      if (!Number.isInteger(productIndex) || !lightboxProducts[productIndex]) return;

      opener = trigger;
      currentProduct = productIndex;
      currentPhoto = 0;
      showPhoto();
      viewer.showModal();
      viewer.querySelector('.product-lightbox-close').focus();
    });

    viewer.querySelector('.product-lightbox-close').addEventListener('click', close);
    viewer.addEventListener('close', () => {
      pointers.clear();
      resetImageTransform();
      opener?.focus();
      opener = null;
    });
    previous.addEventListener('click', () => stepPhoto(-1));
    next.addEventListener('click', () => stepPhoto(1));

    viewer.addEventListener('click', event => {
      if (event.target === viewer) close();
    });
    viewer.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const images = getProductImages(lightboxProducts[currentProduct]);
        if (images.length < 2) return;
        stepPhoto(event.key === 'ArrowRight' ? 1 : -1);
      }
    });

    const pointerDistance = () => {
      const [first, second] = [...pointers.values()];
      return Math.hypot(second.x - first.x, second.y - first.y);
    };

    stage.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse') return;
      event.preventDefault();
      stage.setPointerCapture(event.pointerId);
      if (pointers.size === 0) hasPinched = false;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.size === 1) {
        gestureStart = {
          x: event.clientX,
          y: event.clientY,
          scale,
          panX,
          panY
        };
      } else if (pointers.size === 2) {
        hasPinched = true;
        gestureStart = null;
        pinchStartDistance = pointerDistance();
        pinchStartScale = scale;
      }
    });

    stage.addEventListener('pointermove', event => {
      if (!pointers.has(event.pointerId)) return;
      event.preventDefault();
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.size >= 2 && pinchStartDistance > 0) {
        scale = Math.max(1, Math.min(4, pinchStartScale * pointerDistance() / pinchStartDistance));
      } else if (pointers.size === 1 && scale > 1 && gestureStart) {
        panX = gestureStart.panX + event.clientX - gestureStart.x;
        panY = gestureStart.panY + event.clientY - gestureStart.y;
      }

      applyImageTransform();
    });

    const finishPointer = (event, allowSwipe) => {
      if (!pointers.has(event.pointerId)) return;
      const start = gestureStart;
      const difference = start ? event.clientX - start.x : 0;
      pointers.delete(event.pointerId);

      if (pointers.size === 1) {
        const remaining = [...pointers.values()][0];
        gestureStart = {
          x: remaining.x,
          y: remaining.y,
          scale,
          panX,
          panY
        };
      } else {
        gestureStart = null;
        if (allowSwipe && !hasPinched && start && scale === 1 && Math.abs(difference) > 50) {
          stepPhoto(difference < 0 ? 1 : -1);
        }
        hasPinched = false;
      }
    };

    stage.addEventListener('pointerup', event => finishPointer(event, true));
    stage.addEventListener('pointercancel', event => finishPointer(event, false));
  };

  // PRODUCT GRID
  const renderProducts = products => {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    const validProducts = (products || []).filter(product =>
      product && getProductImages(product).length
    );
    lightboxProducts = validProducts;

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
      const productIndex = validProducts.indexOf(product);
      const price = money(product.price);
      const description = String(product.description || '').trim();
      const paymentLink = safePaymentLink(product.payment_link);

      return `
        <article class="product-card">
          <div class="product-image">
            <button
              class="gallery-open"
              type="button"
              data-product="${productIndex}"
              aria-label="View ${escapeHTML(name)} photos"
            >
              <img
                src="${escapeHTML(photo)}"
                alt="${escapeHTML(name)}"
                loading="lazy"
              >
            </button>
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

  const productGrid = document.getElementById('product-grid');
  if (productGrid) setupProductLightbox(productGrid);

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

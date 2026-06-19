/**
 * E-commerce Product Page — Interactive Script
 * Handles: Gallery, Lightbox, Cart, Quantity Selector, Mobile Nav
 */

(function () {
  'use strict';

  // =========================================================================
  // Product Data
  // =========================================================================

  const product = {
    name: 'Fall Limited Edition Sneakers',
    price: 125.0,
    originalPrice: 250.0,
    discount: 50,
    thumbnail: './images/image-product-1-thumbnail.jpg',
    images: [
      './images/image-product-1.jpg',
      './images/image-product-2.jpg',
      './images/image-product-3.jpg',
      './images/image-product-4.jpg',
    ],
  };

  // =========================================================================
  // State
  // =========================================================================

  let currentGalleryIndex = 0;
  let currentLightboxIndex = 0;
  let quantity = 0;
  let cart = []; // { name, price, quantity, thumbnail }

  // =========================================================================
  // DOM References
  // =========================================================================

  // Header / Cart
  const cartToggle = document.getElementById('cart-toggle');
  const cartDropdown = document.getElementById('cart-dropdown');
  const cartBadge = document.getElementById('cart-badge');
  const cartBody = document.getElementById('cart-body');
  const cartEmptyMsg = document.getElementById('cart-empty-msg');

  // Gallery
  const galleryMain = document.getElementById('gallery-main');
  const galleryMainImage = document.getElementById('gallery-main-image');
  const galleryPrev = document.getElementById('gallery-prev');
  const galleryNext = document.getElementById('gallery-next');
  const galleryThumbs = document.querySelectorAll('.gallery__thumb');

  // Lightbox
  const lightboxOverlay = document.getElementById('lightbox-overlay');
  const lightboxMainImage = document.getElementById('lightbox-main-image');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxThumbs = document.querySelectorAll('.lightbox__thumb');

  // Quantity
  const qtyDecrease = document.getElementById('qty-decrease');
  const qtyIncrease = document.getElementById('qty-increase');
  const qtyValue = document.getElementById('qty-value');

  // Add to cart
  const addToCartBtn = document.getElementById('add-to-cart');

  // Mobile nav
  const mobileMenuOpen = document.getElementById('mobile-menu-open');
  const mobileMenuClose = document.getElementById('mobile-menu-close');
  const mobileNavOverlay = document.getElementById('mobile-nav-overlay');

  // =========================================================================
  // Utility Helpers
  // =========================================================================

  /** Switch an image with a smooth crossfade */
  function switchImage(imgEl, newSrc, callback) {
    imgEl.classList.add('is-switching');
    setTimeout(() => {
      imgEl.src = newSrc;
      imgEl.classList.remove('is-switching');
      if (callback) callback();
    }, 200);
  }

  /** Update active thumbnail state */
  function setActiveThumbnail(thumbs, index) {
    thumbs.forEach((thumb, i) => {
      const isActive = i === index;
      thumb.classList.toggle('is-active', isActive);
      thumb.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  /** Check if viewport is desktop width */
  function isDesktop() {
    return window.matchMedia('(min-width: 900px)').matches;
  }

  // =========================================================================
  // Gallery
  // =========================================================================

  function goToGalleryImage(index) {
    if (index < 0) index = product.images.length - 1;
    if (index >= product.images.length) index = 0;
    currentGalleryIndex = index;
    switchImage(galleryMainImage, product.images[index]);
    setActiveThumbnail(galleryThumbs, index);
  }

  // Thumbnail clicks
  galleryThumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const index = parseInt(thumb.dataset.index, 10);
      goToGalleryImage(index);
    });
  });

  // Mobile arrow navigation
  galleryPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    goToGalleryImage(currentGalleryIndex - 1);
  });

  galleryNext.addEventListener('click', (e) => {
    e.stopPropagation();
    goToGalleryImage(currentGalleryIndex + 1);
  });

  // Open lightbox on main image click (desktop only)
  galleryMain.addEventListener('click', () => {
    if (isDesktop()) {
      openLightbox(currentGalleryIndex);
    }
  });

  galleryMain.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && isDesktop()) {
      e.preventDefault();
      openLightbox(currentGalleryIndex);
    }
  });

  // Touch swipe support for mobile gallery
  let touchStartX = 0;
  let touchEndX = 0;

  galleryMain.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  galleryMain.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToGalleryImage(currentGalleryIndex + 1);
      } else {
        goToGalleryImage(currentGalleryIndex - 1);
      }
    }
  }, { passive: true });

  // =========================================================================
  // Lightbox
  // =========================================================================

  function openLightbox(startIndex) {
    currentLightboxIndex = startIndex;
    lightboxMainImage.src = product.images[startIndex];
    setActiveThumbnail(lightboxThumbs, startIndex);
    lightboxOverlay.style.display = 'flex';
    // Force reflow for transition
    void lightboxOverlay.offsetWidth;
    lightboxOverlay.classList.add('is-open');
    document.body.classList.add('is-locked');
    lightboxClose.focus();
    // Trap focus
    trapFocusIn(lightboxOverlay);
  }

  function closeLightbox() {
    lightboxOverlay.classList.add('is-closing');
    lightboxOverlay.classList.remove('is-open');
    setTimeout(() => {
      lightboxOverlay.style.display = 'none';
      lightboxOverlay.classList.remove('is-closing');
      document.body.classList.remove('is-locked');
      galleryMain.focus();
    }, 350);
    removeFocusTrap();
  }

  function goToLightboxImage(index) {
    if (index < 0) index = product.images.length - 1;
    if (index >= product.images.length) index = 0;
    currentLightboxIndex = index;
    switchImage(lightboxMainImage, product.images[index]);
    setActiveThumbnail(lightboxThumbs, index);
  }

  lightboxClose.addEventListener('click', closeLightbox);

  lightboxOverlay.addEventListener('click', (e) => {
    if (e.target === lightboxOverlay) {
      closeLightbox();
    }
  });

  lightboxPrev.addEventListener('click', () => {
    goToLightboxImage(currentLightboxIndex - 1);
  });

  lightboxNext.addEventListener('click', () => {
    goToLightboxImage(currentLightboxIndex + 1);
  });

  lightboxThumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const index = parseInt(thumb.dataset.index, 10);
      goToLightboxImage(index);
    });
  });

  // Keyboard navigation for lightbox
  document.addEventListener('keydown', (e) => {
    if (!lightboxOverlay.classList.contains('is-open')) return;
    switch (e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        goToLightboxImage(currentLightboxIndex - 1);
        break;
      case 'ArrowRight':
        goToLightboxImage(currentLightboxIndex + 1);
        break;
    }
  });

  // =========================================================================
  // Focus Trap (for Lightbox & Mobile Nav)
  // =========================================================================

  let focusTrapHandler = null;

  function trapFocusIn(container) {
    removeFocusTrap();
    focusTrapHandler = function (e) {
      if (e.key !== 'Tab') return;
      const focusable = container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', focusTrapHandler);
  }

  function removeFocusTrap() {
    if (focusTrapHandler) {
      document.removeEventListener('keydown', focusTrapHandler);
      focusTrapHandler = null;
    }
  }

  // =========================================================================
  // Quantity Selector
  // =========================================================================

  function updateQuantityDisplay() {
    qtyValue.textContent = quantity;
  }

  qtyDecrease.addEventListener('click', () => {
    if (quantity > 0) {
      quantity--;
      updateQuantityDisplay();
    } else {
      qtyValue.parentElement.classList.add('shake');
      setTimeout(() => qtyValue.parentElement.classList.remove('shake'), 400);
    }
  });

  qtyIncrease.addEventListener('click', () => {
    quantity++;
    updateQuantityDisplay();
  });

  // =========================================================================
  // Cart
  // =========================================================================

  function renderCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Badge
    if (totalItems > 0) {
      cartBadge.textContent = totalItems;
      cartBadge.classList.add('is-visible');
    } else {
      cartBadge.classList.remove('is-visible');
    }

    // Cart body
    if (cart.length === 0) {
      cartBody.innerHTML = '<p class="cart-dropdown__empty" id="cart-empty-msg">Your cart is empty.</p>';
      return;
    }

    let html = '';
    cart.forEach((item, idx) => {
      const total = (item.price * item.quantity).toFixed(2);
      html += `
        <div class="cart-item" data-cart-index="${idx}">
          <img class="cart-item__image" src="${item.thumbnail}" alt="${item.name}" width="50" height="50">
          <div class="cart-item__details">
            <p class="cart-item__name">${item.name}</p>
            <p class="cart-item__pricing">
              $${item.price.toFixed(2)} x ${item.quantity}
              <span class="cart-item__total">$${total}</span>
            </p>
          </div>
          <button class="cart-item__delete-btn" data-cart-index="${idx}" aria-label="Remove ${item.name} from cart">
            <img src="./images/icon-delete.svg" alt="" width="14" height="16">
          </button>
        </div>
      `;
    });

    html += '<button class="cart-dropdown__checkout-btn" id="checkout-btn">Checkout</button>';
    cartBody.innerHTML = html;

    // Attach delete handlers
    cartBody.querySelectorAll('.cart-item__delete-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.cartIndex, 10);
        cart.splice(idx, 1);
        renderCart();
      });
    });
  }

  // Add to cart
  addToCartBtn.addEventListener('click', () => {
    if (quantity === 0) {
      // Shake the quantity selector to signal user should pick a quantity
      qtyValue.parentElement.classList.add('shake');
      setTimeout(() => qtyValue.parentElement.classList.remove('shake'), 400);
      return;
    }

    // Check if product is already in cart
    const existingIndex = cart.findIndex((item) => item.name === product.name);
    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        name: product.name,
        price: product.price,
        quantity: quantity,
        thumbnail: product.thumbnail,
      });
    }

    // Reset quantity
    quantity = 0;
    updateQuantityDisplay();
    renderCart();

    // Visual feedback — button pulse
    addToCartBtn.classList.add('is-added');
    setTimeout(() => addToCartBtn.classList.remove('is-added'), 600);

    // Open cart briefly to show item was added
    if (!cartDropdown.classList.contains('is-open')) {
      toggleCart();
      setTimeout(() => {
        if (cartDropdown.classList.contains('is-open')) {
          toggleCart();
        }
      }, 2500);
    }
  });

  // Toggle cart dropdown
  function toggleCart() {
    const isOpen = cartDropdown.classList.contains('is-open');
    cartDropdown.classList.toggle('is-open');
    cartToggle.setAttribute('aria-expanded', !isOpen);
  }

  cartToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleCart();
  });

  // Close cart when clicking outside
  document.addEventListener('click', (e) => {
    if (
      cartDropdown.classList.contains('is-open') &&
      !cartDropdown.contains(e.target) &&
      !cartToggle.contains(e.target)
    ) {
      toggleCart();
    }
  });

  // =========================================================================
  // Mobile Navigation
  // =========================================================================

  function openMobileNav() {
    mobileNavOverlay.classList.add('is-open');
    mobileNavOverlay.setAttribute('aria-hidden', 'false');
    mobileMenuOpen.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
    mobileMenuClose.focus();
    trapFocusIn(mobileNavOverlay);
  }

  function closeMobileNav() {
    mobileNavOverlay.classList.remove('is-open');
    mobileNavOverlay.setAttribute('aria-hidden', 'true');
    mobileMenuOpen.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    mobileMenuOpen.focus();
    removeFocusTrap();
  }

  mobileMenuOpen.addEventListener('click', openMobileNav);
  mobileMenuClose.addEventListener('click', closeMobileNav);

  mobileNavOverlay.addEventListener('click', (e) => {
    if (e.target === mobileNavOverlay) {
      closeMobileNav();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNavOverlay.classList.contains('is-open')) {
      closeMobileNav();
    }
  });

  // =========================================================================
  // Init
  // =========================================================================

  renderCart();
})();

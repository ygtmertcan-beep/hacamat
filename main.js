/* ========================================
   HACAMAT.COM — MAIN JAVASCRIPT
   ======================================== */

// ---- DOM Ready ----
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initScrollAnimations();
  initBackToTop();
  initAccordion();
  initCounters();
  initCart();
  initFilters();
  initSearchBar();
  initContactForm();
  initExpertFinder();
  initTestimonialSlider();
});

/* ========================================
   NAVBAR
   ======================================== */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
  });

  // Active link highlight
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.navbar__link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* ========================================
   MOBILE MENU
   ======================================== */
function initMobileMenu() {
  const toggle = document.querySelector('.navbar__toggle');
  const menu = document.querySelector('.mobile-menu');
  const backdrop = document.querySelector('.mobile-menu__backdrop');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    menu.classList.toggle('active');
    if (backdrop) backdrop.classList.toggle('active');
    document.body.style.overflow = menu.classList.contains('active') ? 'hidden' : '';
  });

  if (backdrop) {
    backdrop.addEventListener('click', () => {
      toggle.classList.remove('active');
      menu.classList.remove('active');
      backdrop.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // Close menu on link click
  const mobileLinks = document.querySelectorAll('.mobile-menu__link');
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      menu.classList.remove('active');
      if (backdrop) backdrop.classList.remove('active');
      document.body.style.overflow = '';
    });
  });
}

/* ========================================
   SCROLL ANIMATIONS (Intersection Observer)
   ======================================== */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

/* ========================================
   BACK TO TOP BUTTON
   ======================================== */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ========================================
   ACCORDION / FAQ
   ======================================== */
function initAccordion() {
  const items = document.querySelectorAll('.accordion__item');
  if (!items.length) return;

  items.forEach(item => {
    const header = item.querySelector('.accordion__header');
    const body = item.querySelector('.accordion__body');
    if (!header || !body) return;

    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all others
      items.forEach(other => {
        other.classList.remove('active');
        const otherBody = other.querySelector('.accordion__body');
        if (otherBody) otherBody.style.maxHeight = '0';
      });

      // Toggle current
      if (!isActive) {
        item.classList.add('active');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });
}

/* ========================================
   ANIMATED COUNTERS
   ======================================== */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-count'));
  const suffix = el.getAttribute('data-suffix') || '';
  const prefix = el.getAttribute('data-prefix') || '';
  const duration = 2000;
  const start = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);

    el.textContent = prefix + current.toLocaleString('tr-TR') + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

/* ========================================
   SHOPPING CART
   ======================================== */
let cart = [];

function initCart() {
  // Cart sidebar toggle
  const cartBtn = document.querySelector('[data-cart-toggle]');
  const cartSidebar = document.querySelector('.cart-sidebar');
  const cartClose = document.querySelector('.cart-sidebar__close');
  const cartOverlay = document.querySelector('.cart-overlay');

  if (cartBtn && cartSidebar) {
    cartBtn.addEventListener('click', () => {
      cartSidebar.classList.add('active');
      if (cartOverlay) cartOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  }

  if (cartClose && cartSidebar) {
    cartClose.addEventListener('click', closeCart);
  }

  if (cartOverlay) {
    cartOverlay.addEventListener('click', closeCart);
  }

  // Add to cart buttons
  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      const productId = btn.getAttribute('data-add-to-cart');
      const card = btn.closest('.product-card');
      if (!card) return;

      const product = {
        id: productId,
        name: card.querySelector('.product-card__title')?.textContent || 'Ürün',
        price: parseFloat(card.querySelector('.product-card__price')?.textContent?.replace(/[^\d,]/g, '').replace(',', '.')) || 0,
        quantity: 1
      };

      addToCart(product);
      showToast('Ürün sepete eklendi! ✓', 'success');
    });
  });
}

function addToCart(product) {
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push(product);
  }
  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCartUI();
}

function updateCartQuantity(productId, delta) {
  const item = cart.find(item => item.id === productId);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(productId);
      return;
    }
  }
  updateCartUI();
}

function updateCartUI() {
  const itemsContainer = document.querySelector('.cart-sidebar__items');
  const totalEl = document.querySelector('.cart-sidebar__total-amount');
  const cartCount = document.querySelector('.cart-count');

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (cartCount) {
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
  }

  if (totalEl) {
    totalEl.textContent = totalPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' ₺';
  }

  if (itemsContainer) {
    if (cart.length === 0) {
      itemsContainer.innerHTML = '<p style="text-align:center;color:var(--clr-text-muted);padding:2rem 0;">Sepetiniz boş</p>';
      return;
    }

    itemsContainer.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item__image">
          <div style="width:100%;height:100%;background:var(--clr-primary-subtle);display:flex;align-items:center;justify-content:center;font-size:1.5rem;">🏺</div>
        </div>
        <div class="cart-item__info">
          <div class="cart-item__name">${item.name}</div>
          <div class="cart-item__price">${item.price.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</div>
          <div class="cart-item__quantity">
            <button class="cart-item__qty-btn" onclick="updateCartQuantity('${item.id}', -1)">−</button>
            <span>${item.quantity}</span>
            <button class="cart-item__qty-btn" onclick="updateCartQuantity('${item.id}', 1)">+</button>
          </div>
        </div>
        <button onclick="removeFromCart('${item.id}')" style="color:var(--clr-error);font-size:1.2rem;align-self:flex-start;">✕</button>
      </div>
    `).join('');
  }
}

function closeCart() {
  const cartSidebar = document.querySelector('.cart-sidebar');
  const cartOverlay = document.querySelector('.cart-overlay');
  if (cartSidebar) cartSidebar.classList.remove('active');
  if (cartOverlay) cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

/* ========================================
   TOAST NOTIFICATIONS
   ======================================== */
function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
    <span>${message}</span>
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('active');
  });

  setTimeout(() => {
    toast.classList.remove('active');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

/* ========================================
   FILTERS
   ======================================== */
function initFilters() {
  const filterTags = document.querySelectorAll('.filter-tag');
  if (!filterTags.length) return;

  filterTags.forEach(tag => {
    tag.addEventListener('click', () => {
      // If in a group, deselect others (or toggle if multi-select)
      const group = tag.closest('.filter-tags');
      if (group) {
        group.querySelectorAll('.filter-tag').forEach(t => t.classList.remove('active'));
      }
      tag.classList.add('active');

      const filter = tag.getAttribute('data-filter');
      filterItems(filter);
    });
  });
}

function filterItems(category) {
  const items = document.querySelectorAll('[data-category]');
  items.forEach(item => {
    if (category === 'all' || item.getAttribute('data-category') === category) {
      item.style.display = '';
      item.style.animation = 'fadeInUp 0.4s ease both';
    } else {
      item.style.display = 'none';
    }
  });
}

/* ========================================
   SEARCH BAR
   ======================================== */
function initSearchBar() {
  const searchInputs = document.querySelectorAll('.search-bar__input, [data-search]');
  searchInputs.forEach(input => {
    let timeout;
    input.addEventListener('input', (e) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        const query = e.target.value.toLowerCase().trim();
        searchItems(query);
      }, 300);
    });
  });
}

function searchItems(query) {
  const items = document.querySelectorAll('[data-searchable]');
  items.forEach(item => {
    const text = item.textContent.toLowerCase();
    if (!query || text.includes(query)) {
      item.style.display = '';
      item.style.animation = 'fadeInUp 0.3s ease both';
    } else {
      item.style.display = 'none';
    }
  });
}

/* ========================================
   CONTACT FORM
   ======================================== */
function initContactForm() {
  const form = document.querySelector('#contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Basic validation
    const name = form.querySelector('[name="name"]');
    const email = form.querySelector('[name="email"]');
    const message = form.querySelector('[name="message"]');

    if (!name?.value?.trim()) {
      showToast('Lütfen adınızı girin', 'error');
      name?.focus();
      return;
    }

    if (!email?.value?.trim() || !isValidEmail(email.value)) {
      showToast('Lütfen geçerli bir e-posta girin', 'error');
      email?.focus();
      return;
    }

    if (!message?.value?.trim()) {
      showToast('Lütfen mesajınızı yazın', 'error');
      message?.focus();
      return;
    }

    // Simulate sending
    const submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) {
      submitBtn.textContent = 'Gönderiliyor...';
      submitBtn.disabled = true;
    }

    setTimeout(() => {
      showToast('Mesajınız başarıyla gönderildi! ✓', 'success');
      form.reset();
      if (submitBtn) {
        submitBtn.textContent = 'Mesaj Gönder';
        submitBtn.disabled = false;
      }
    }, 1500);
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ========================================
   EXPERT FINDER
   ======================================== */
const expertsData = [
  {
    id: 1,
    name: 'Ahmet Yılmaz',
    specialty: 'Yaş Hacamat (Hijama) Uzmanı',
    city: 'İstanbul',
    district: 'Fatih',
    experience: 12,
    rating: 4.9,
    reviews: 234,
    gender: 'male',
    lat: 41.0082,
    lng: 28.9784,
    phone: '+90 532 XXX XX XX',
    hours: 'Pzt-Cmt: 09:00-18:00',
    certifications: ['Sağlık Bakanlığı Sertifikası', 'Hacamat Uzmanlık Belgesi'],
    avatar: '👨‍⚕️'
  },
  {
    id: 2,
    name: 'Fatma Kaya',
    specialty: 'Kadın Hacamat Uzmanı',
    city: 'İstanbul',
    district: 'Üsküdar',
    experience: 8,
    rating: 4.8,
    reviews: 189,
    gender: 'female',
    lat: 41.0234,
    lng: 29.0155,
    phone: '+90 533 XXX XX XX',
    hours: 'Pzt-Cum: 10:00-17:00',
    certifications: ['Hacamat Uzmanlık Belgesi', 'İlk Yardım Sertifikası'],
    avatar: '👩‍⚕️'
  },
  {
    id: 3,
    name: 'Mehmet Demir',
    specialty: 'Geleneksel Hacamat Terapisti',
    city: 'Ankara',
    district: 'Keçiören',
    experience: 15,
    rating: 4.9,
    reviews: 312,
    gender: 'male',
    lat: 39.9334,
    lng: 32.8597,
    phone: '+90 535 XXX XX XX',
    hours: 'Pzt-Cmt: 08:00-19:00',
    certifications: ['Sağlık Bakanlığı Sertifikası', 'Uluslararası Hijama Sertifikası'],
    avatar: '👨‍⚕️'
  },
  {
    id: 4,
    name: 'Ayşe Öztürk',
    specialty: 'Kadın Hacamat ve Sülük Terapisti',
    city: 'İzmir',
    district: 'Konak',
    experience: 10,
    rating: 4.7,
    reviews: 156,
    gender: 'female',
    lat: 38.4192,
    lng: 27.1287,
    phone: '+90 536 XXX XX XX',
    hours: 'Sal-Cmt: 09:00-17:00',
    certifications: ['Hacamat Uzmanlık Belgesi'],
    avatar: '👩‍⚕️'
  },
  {
    id: 5,
    name: 'Mustafa Şahin',
    specialty: 'Yaş & Kuru Hacamat Uzmanı',
    city: 'Bursa',
    district: 'Osmangazi',
    experience: 20,
    rating: 5.0,
    reviews: 421,
    gender: 'male',
    lat: 40.1826,
    lng: 29.0665,
    phone: '+90 537 XXX XX XX',
    hours: 'Her gün: 08:00-20:00',
    certifications: ['Sağlık Bakanlığı Sertifikası', 'Hacamat Uzmanlık Belgesi', 'Uluslararası Hijama Sertifikası'],
    avatar: '👨‍⚕️'
  },
  {
    id: 6,
    name: 'Zeynep Arslan',
    specialty: 'Kadın Hacamat Uzmanı',
    city: 'Konya',
    district: 'Meram',
    experience: 7,
    rating: 4.8,
    reviews: 98,
    gender: 'female',
    lat: 37.8716,
    lng: 32.4846,
    phone: '+90 538 XXX XX XX',
    hours: 'Pzt-Cum: 09:00-16:00',
    certifications: ['Hacamat Uzmanlık Belgesi', 'Fitoterapi Sertifikası'],
    avatar: '👩‍⚕️'
  },
  {
    id: 7,
    name: 'Ali Koç',
    specialty: 'Geleneksel ve Tamamlayıcı Tıp Uzmanı',
    city: 'Antalya',
    district: 'Muratpaşa',
    experience: 11,
    rating: 4.6,
    reviews: 143,
    gender: 'male',
    lat: 36.8969,
    lng: 30.7133,
    phone: '+90 539 XXX XX XX',
    hours: 'Pzt-Cmt: 09:00-18:00',
    certifications: ['Sağlık Bakanlığı Sertifikası', 'GETAT Sertifikası'],
    avatar: '👨‍⚕️'
  },
  {
    id: 8,
    name: 'Hatice Yıldız',
    specialty: 'Kadın Hacamat ve Kupa Terapisti',
    city: 'İstanbul',
    district: 'Başakşehir',
    experience: 6,
    rating: 4.7,
    reviews: 87,
    gender: 'female',
    lat: 41.0936,
    lng: 28.8024,
    phone: '+90 530 XXX XX XX',
    hours: 'Pzt-Cum: 10:00-18:00',
    certifications: ['Hacamat Uzmanlık Belgesi'],
    avatar: '👩‍⚕️'
  }
];

function initExpertFinder() {
  const container = document.querySelector('#expertsList');
  if (!container) return;

  renderExperts(expertsData);

  // City filter
  const cityFilter = document.querySelector('#cityFilter');
  const genderFilter = document.querySelector('#genderFilter');
  const locationBtn = document.querySelector('#locationBtn');

  if (cityFilter) {
    cityFilter.addEventListener('change', () => applyExpertFilters());
  }
  if (genderFilter) {
    genderFilter.addEventListener('change', () => applyExpertFilters());
  }
  if (locationBtn) {
    locationBtn.addEventListener('click', getUserLocation);
  }

  // Search
  const searchInput = document.querySelector('#expertSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      applyExpertFilters();
    });
  }
}

function applyExpertFilters() {
  const cityFilter = document.querySelector('#cityFilter');
  const genderFilter = document.querySelector('#genderFilter');
  const searchInput = document.querySelector('#expertSearch');

  let filtered = [...expertsData];

  const city = cityFilter?.value;
  if (city && city !== 'all') {
    filtered = filtered.filter(e => e.city === city);
  }

  const gender = genderFilter?.value;
  if (gender && gender !== 'all') {
    filtered = filtered.filter(e => e.gender === gender);
  }

  const query = searchInput?.value?.toLowerCase().trim();
  if (query) {
    filtered = filtered.filter(e =>
      e.name.toLowerCase().includes(query) ||
      e.specialty.toLowerCase().includes(query) ||
      e.city.toLowerCase().includes(query) ||
      e.district.toLowerCase().includes(query)
    );
  }

  renderExperts(filtered);
}

function getUserLocation() {
  const locationBtn = document.querySelector('#locationBtn');
  if (!navigator.geolocation) {
    showToast('Tarayıcınız konum özelliğini desteklemiyor', 'error');
    return;
  }

  if (locationBtn) {
    locationBtn.textContent = '📍 Konum Alınıyor...';
    locationBtn.disabled = true;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const userLat = pos.coords.latitude;
      const userLng = pos.coords.longitude;

      const sorted = expertsData.map(expert => ({
        ...expert,
        distance: calculateDistance(userLat, userLng, expert.lat, expert.lng)
      })).sort((a, b) => a.distance - b.distance);

      renderExperts(sorted);
      showToast('Uzmanlar size en yakın olandan sıralandı! 📍', 'success');

      if (locationBtn) {
        locationBtn.textContent = '📍 Konum Bulundu ✓';
        locationBtn.disabled = false;
      }
    },
    (err) => {
      showToast('Konum alınamadı. Lütfen konum izni verin.', 'error');
      if (locationBtn) {
        locationBtn.textContent = '📍 Konumuma Göre Sırala';
        locationBtn.disabled = false;
      }
    }
  );
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function renderExperts(experts) {
  const container = document.querySelector('#expertsList');
  if (!container) return;

  if (experts.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:3rem;color:var(--clr-text-muted);">
        <p style="font-size:3rem;margin-bottom:1rem;">🔍</p>
        <p style="font-size:1.1rem;">Aradığınız kriterlere uygun uzman bulunamadı.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = experts.map(expert => `
    <div class="expert-card animate-on-scroll" data-searchable>
      <div class="expert-card__avatar">
        <span style="font-size:2.5rem;">${expert.avatar}</span>
      </div>
      <div class="expert-card__info">
        <h3 class="expert-card__name">${expert.name}</h3>
        <p class="expert-card__specialty">${expert.specialty}</p>
        <div class="expert-card__details">
          <span>📍 ${expert.district}, ${expert.city}</span>
          <span>⏱ ${expert.experience} yıl deneyim</span>
          <span class="expert-card__rating">⭐ ${expert.rating}</span>
          <span>(${expert.reviews} değerlendirme)</span>
          ${expert.distance ? `<span class="expert-card__distance">📏 ${expert.distance.toFixed(1)} km</span>` : ''}
        </div>
      </div>
      <div class="expert-card__actions">
        <button class="btn btn--primary btn--sm" onclick="showExpertModal(${expert.id})">Detay</button>
        <button class="btn btn--outline btn--sm" onclick="window.open('https://wa.me/905XXXXXXXXX', '_blank')">WhatsApp</button>
      </div>
    </div>
  `).join('');

  // Re-init scroll animations for new elements
  initScrollAnimations();
}

function showExpertModal(expertId) {
  const expert = expertsData.find(e => e.id === expertId);
  if (!expert) return;

  const overlay = document.querySelector('.modal-overlay') || createModal();

  overlay.querySelector('.modal__title').textContent = expert.name;
  overlay.querySelector('.modal__body').innerHTML = `
    <div style="text-align:center;margin-bottom:1.5rem;">
      <div style="width:100px;height:100px;border-radius:50%;background:var(--clr-primary-subtle);display:flex;align-items:center;justify-content:center;font-size:3rem;margin:0 auto 1rem;">${expert.avatar}</div>
      <h3 style="font-family:var(--ff-heading);margin-bottom:0.25rem;">${expert.name}</h3>
      <p style="color:var(--clr-primary);font-weight:500;">${expert.specialty}</p>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1.5rem;">
      <div style="padding:1rem;background:var(--clr-bg-primary);border-radius:var(--radius-md);text-align:center;">
        <div style="font-size:1.5rem;font-weight:700;color:var(--clr-primary);">${expert.experience}</div>
        <div style="font-size:0.75rem;color:var(--clr-text-muted);">Yıl Deneyim</div>
      </div>
      <div style="padding:1rem;background:var(--clr-bg-primary);border-radius:var(--radius-md);text-align:center;">
        <div style="font-size:1.5rem;font-weight:700;color:var(--clr-accent);">⭐ ${expert.rating}</div>
        <div style="font-size:0.75rem;color:var(--clr-text-muted);">${expert.reviews} Değerlendirme</div>
      </div>
    </div>
    <div style="margin-bottom:1rem;">
      <p style="font-weight:600;margin-bottom:0.5rem;">📍 Konum</p>
      <p style="color:var(--clr-text-muted);font-size:0.9rem;">${expert.district}, ${expert.city}</p>
    </div>
    <div style="margin-bottom:1rem;">
      <p style="font-weight:600;margin-bottom:0.5rem;">🕐 Çalışma Saatleri</p>
      <p style="color:var(--clr-text-muted);font-size:0.9rem;">${expert.hours}</p>
    </div>
    <div style="margin-bottom:1rem;">
      <p style="font-weight:600;margin-bottom:0.5rem;">📜 Sertifikalar</p>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
        ${expert.certifications.map(cert => `<span style="padding:4px 12px;background:var(--clr-primary-subtle);color:var(--clr-primary);border-radius:999px;font-size:0.75rem;font-weight:600;">${cert}</span>`).join('')}
      </div>
    </div>
    <div style="margin-top:1.5rem;display:flex;gap:0.75rem;">
      <a href="tel:${expert.phone.replace(/\s/g, '')}" class="btn btn--primary" style="flex:1;text-align:center;">📞 Ara</a>
      <a href="https://wa.me/905XXXXXXXXX" target="_blank" class="btn btn--outline" style="flex:1;text-align:center;">💬 WhatsApp</a>
    </div>
  `;

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function createModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal__header">
        <h3 class="modal__title"></h3>
        <button class="modal__close" onclick="closeModal()">✕</button>
      </div>
      <div class="modal__body"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  return overlay;
}

function closeModal() {
  const overlay = document.querySelector('.modal-overlay');
  if (overlay) {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/* ========================================
   TESTIMONIAL SLIDER
   ======================================== */
function initTestimonialSlider() {
  const slider = document.querySelector('.testimonial-slider');
  if (!slider) return;

  const slides = slider.querySelectorAll('.testimonial-card');
  const prevBtn = slider.querySelector('.slider-prev');
  const nextBtn = slider.querySelector('.slider-next');
  const dotsContainer = slider.querySelector('.slider-dots');
  let currentSlide = 0;

  if (slides.length <= 1) return;

  // Create dots
  if (dotsContainer) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = `slider-dot${i === 0 ? ' active' : ''}`;
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    });
  }

  function goToSlide(index) {
    slides.forEach(slide => {
      slide.style.display = 'none';
      slide.style.opacity = '0';
    });

    slides[index].style.display = 'block';
    requestAnimationFrame(() => {
      slides[index].style.opacity = '1';
    });

    currentSlide = index;

    // Update dots
    if (dotsContainer) {
      dotsContainer.querySelectorAll('.slider-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
      });
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goToSlide(currentSlide > 0 ? currentSlide - 1 : slides.length - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goToSlide(currentSlide < slides.length - 1 ? currentSlide + 1 : 0);
    });
  }

  // Initialize
  goToSlide(0);

  // Auto-slide
  setInterval(() => {
    goToSlide(currentSlide < slides.length - 1 ? currentSlide + 1 : 0);
  }, 5000);
}

/* ========================================
   UTILITY: Escape key closes modals/sidebars
   ======================================== */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeCart();

    // Close mobile menu
    const toggle = document.querySelector('.navbar__toggle');
    const menu = document.querySelector('.mobile-menu');
    const backdrop = document.querySelector('.mobile-menu__backdrop');
    if (toggle?.classList.contains('active')) {
      toggle.classList.remove('active');
      menu?.classList.remove('active');
      backdrop?.classList.remove('active');
      document.body.style.overflow = '';
    }
  }
});

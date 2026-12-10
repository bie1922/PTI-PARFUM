/**
 * PTI PARFUM — CORE APPLICATION & INFORMATION ARCHITECTURE ENGINE (v7)
 * Mengelola Multi-Faceted Filter, Breadcrumb Wayfinding, Active ScrollSpy,
 * Reading Progress Bar, Interactive Olfactory Pyramid, Scent Profile Bars,
 * Interactive Site Map Tree, Scent Finder Quiz, Comparison Matrix & Cart.
 */

(function () {
  'use strict';

  const products = typeof PTI_PRODUCTS !== 'undefined' ? PTI_PRODUCTS : [];
  const reviews = typeof PTI_REVIEWS !== 'undefined' ? PTI_REVIEWS : [];

  const STORAGE_KEYS = {
    CART: 'pti_parfum_cart_v1',
    PREFS: 'pti_parfum_prefs_v1',
    NEWSLETTER: 'pti_parfum_newsletter_v1'
  };

  const state = {
    cart: [],
    selectedCategory: 'All',
    selectedOccasion: 'All',
    searchQuery: '',
    sortBy: 'default',
    compareList: [],
    currentReviewIndex: 0,
    quizStep: 0,
    quizAnswers: {}
  };

  function formatIDR(amount) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  }

  function renderStars(rating) {
    const fullStars = Math.round(rating);
    let html = '<div class="flex items-center gap-0.5 text-champagne" aria-label="Rating ' + rating + ' dari 5">';
    for (let i = 1; i <= 5; i++) {
      const fillClass = i <= fullStars ? 'fill-champagne text-champagne' : 'text-champagne/30';
      html += `<i data-lucide="star" class="w-3.5 h-3.5 ${fillClass}"></i>`;
    }
    html += '</div>';
    return html;
  }

  function renderScentProfileBars(profile) {
    if (!profile) return '';
    const metrics = [
      { label: 'Freshness', val: profile.freshness || 3 },
      { label: 'Warmth', val: profile.warmth || 3 },
      { label: 'Sweetness', val: profile.sweetness || 3 },
      { label: 'Longevity', val: profile.longevity || 4 },
      { label: 'Sillage', val: profile.sillage || 3 }
    ];

    return `
      <div class="mt-5 p-4 rounded-2xl bg-emeraldDeep/75 border border-white/10">
        <div class="flex items-center justify-between mb-3">
          <span class="text-[11px] uppercase tracking-[0.2em] text-champagne font-semibold">Attribute Visualization • Scent Profile</span>
          <span class="text-[10px] text-mutedText">Skala 1 – 5</span>
        </div>
        <div class="space-y-2.5">
          ${metrics.map(m => {
            const pct = Math.min(Math.max(m.val * 20, 10), 100);
            return `
              <div>
                <div class="flex justify-between text-[11px] mb-1">
                  <span class="text-mutedText">${m.label}</span>
                  <span class="text-softWhite font-semibold">${m.val}/5</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div class="scent-bar-fill h-full rounded-full bg-gradient-to-r from-champagneDark via-champagne to-champagneLight" style="width: ${pct}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function loadStateFromStorage() {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          state.cart = parsed.filter(item =>
            item && typeof item.id === 'string' && typeof item.qty === 'number' && item.qty > 0
          );
        }
      }

      const savedPrefs = localStorage.getItem(STORAGE_KEYS.PREFS);
      if (savedPrefs) {
        const prefs = JSON.parse(savedPrefs);
        if (prefs.selectedCategory) state.selectedCategory = prefs.selectedCategory;
        if (prefs.selectedOccasion) state.selectedOccasion = prefs.selectedOccasion;
        if (prefs.sortBy) state.sortBy = prefs.sortBy;
      }
    } catch (err) {
      console.warn('Gagal memuat data LocalStorage:', err);
    }
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(state.cart));
    } catch (err) {
      console.warn('Gagal menyimpan keranjang ke LocalStorage:', err);
    }
  }

  function savePrefsToStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify({
        selectedCategory: state.selectedCategory,
        selectedOccasion: state.selectedOccasion,
        sortBy: state.sortBy
      }));
    } catch (err) {
      console.warn('Gagal menyimpan preferensi ke LocalStorage:', err);
    }
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    const borderColor = type === 'error' ? 'border-red-400/50' : 'border-champagne/50';
    const iconName = type === 'error' ? 'alert-circle' : 'check-circle-2';
    const iconColor = type === 'error' ? 'text-red-400' : 'text-champagne';

    toast.className = `toast-item pointer-events-auto glass-panel border ${borderColor} rounded-2xl px-4 py-3 shadow-luxury flex items-center gap-3 max-w-sm`;
    toast.innerHTML = `
      <i data-lucide="${iconName}" class="w-4 h-4 ${iconColor} shrink-0"></i>
      <span class="text-xs sm:text-sm text-softWhite font-medium">${message}</span>
    `;

    container.appendChild(toast);
    if (window.lucide) window.lucide.createIcons({ root: toast });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  window.handleImageError = function (imgEl) {
    if (!imgEl || imgEl.dataset.fallbackApplied) return;
    imgEl.dataset.fallbackApplied = 'true';
    imgEl.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 350"><rect width="300" height="350" fill="#10231A"/><text x="150" y="175" text-anchor="middle" fill="#C6A66B" font-family="Georgia, serif" font-size="22">PTI PARFUM</text></svg>`
    );
  };

  function createProductCardHTML(product, index = 0) {
    const delay = Math.min(index * 80, 400);
    const isCompared = state.compareList.includes(product.id);
    const compareBtnClass = isCompared
      ? 'bg-champagne text-emeraldDeep border-champagne font-semibold'
      : 'bg-emeraldDeep/85 text-mutedText border-white/15 hover:border-champagne hover:text-champagne';

    const profile = product.scentProfile || { freshness: 3, warmth: 3, longevity: 4 };

    return `
      <article class="product-card group pti-card overflow-hidden flex flex-col justify-between" style="animation-delay: ${delay}ms">
        <div>
          <div class="relative h-72 bg-gradient-to-b from-emeraldLight/35 to-emeraldDeep/90 flex items-center justify-center p-6 overflow-hidden cursor-pointer" data-action="detail" data-id="${product.id}">
            <div class="absolute top-4 left-4 flex flex-col gap-1.5 items-start">
              <span class="pti-badge">${product.category}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-emeraldCard/90 border border-white/10 text-[10px] text-champagneLight tracking-wider">
                ${product.occasion}
              </span>
            </div>

            <button type="button" data-action="compare" data-id="${product.id}" aria-label="Bandingkan ${product.name}" class="absolute top-4 right-4 z-10 px-3 py-1 rounded-full border text-[11px] transition-all flex items-center gap-1 ${compareBtnClass}">
              <i data-lucide="columns-2" class="w-3 h-3"></i>
              <span>${isCompared ? 'Dipilih' : 'Bandingkan'}</span>
            </button>

            <img
              src="${product.image}"
              alt="${product.name}"
              loading="lazy"
              onerror="handleImageError(this)"
              class="product-visual h-60 w-auto rounded-2xl object-cover shadow-luxury"
            />
            <button type="button" data-action="detail" data-id="${product.id}" aria-label="Lihat detail ${product.name}" class="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 focus:opacity-100 px-3.5 py-1.5 rounded-full bg-emeraldDeep/90 border border-champagne/40 text-xs text-softWhite hover:text-champagne transition-all">
              Detail Piramida
            </button>
          </div>

          <div class="p-6 pb-4">
            <div class="flex items-center justify-between gap-2 mb-2">
              ${renderStars(product.rating)}
              <span class="text-xs text-mutedText">(${product.reviewsCount})</span>
            </div>

            <h3 class="font-serif text-2xl font-semibold text-softWhite group-hover:text-champagne transition-colors cursor-pointer" data-action="detail" data-id="${product.id}">
              ${product.name}
            </h3>

            <p class="text-mutedText text-sm mt-2 line-clamp-2 leading-relaxed">
              ${product.shortDesc}
            </p>

            <!-- Quick Attribute Scannability Badges -->
            <div class="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/5 text-[10px] text-mutedText">
              <div>
                <span class="block">Fresh</span>
                <div class="w-full h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                  <div class="h-full bg-champagne" style="width: ${profile.freshness * 20}%"></div>
                </div>
              </div>
              <div>
                <span class="block">Warmth</span>
                <div class="w-full h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                  <div class="h-full bg-champagne" style="width: ${profile.warmth * 20}%"></div>
                </div>
              </div>
              <div>
                <span class="block">Longevity</span>
                <div class="w-full h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                  <div class="h-full bg-champagneLight" style="width: ${profile.longevity * 20}%"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="px-6 pb-6 pt-3 border-t border-white/5 flex items-center justify-between gap-3">
          <div>
            <span class="text-[11px] uppercase tracking-wider text-mutedText block">${product.volume}</span>
            <span class="font-serif text-xl font-bold text-champagne">${formatIDR(product.price)}</span>
          </div>

          <button type="button" data-action="add" data-id="${product.id}" class="btn-pti-primary px-5 py-2.5 text-xs tracking-[0.12em]">
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Add to Cart</span>
          </button>
        </div>
      </article>
    `;
  }

  function renderFeaturedProducts() {
    const container = document.getElementById('featuredGrid');
    if (!container) return;

    const featured = products.filter(p => p.featured).slice(0, 3);
    container.innerHTML = featured.map((item, idx) => createProductCardHTML(item, idx)).join('');
    if (window.lucide) window.lucide.createIcons({ root: container });
  }

  function updateBreadcrumbs() {
    const catWrap = document.getElementById('breadcrumbCategoryWrap');
    const catLabel = document.getElementById('breadcrumbCategoryLabel');
    const occWrap = document.getElementById('breadcrumbOccasionWrap');
    const occLabel = document.getElementById('breadcrumbOccasionLabel');

    if (catWrap && catLabel) {
      if (state.selectedCategory !== 'All') {
        catWrap.classList.remove('hidden');
        catWrap.classList.add('inline-flex');
        catLabel.textContent = state.selectedCategory;
      } else {
        catWrap.classList.add('hidden');
        catWrap.classList.remove('inline-flex');
      }
    }

    if (occWrap && occLabel) {
      if (state.selectedOccasion !== 'All') {
        occWrap.classList.remove('hidden');
        occWrap.classList.add('inline-flex');
        occLabel.textContent = state.selectedOccasion;
      } else {
        occWrap.classList.add('hidden');
        occWrap.classList.remove('inline-flex');
      }
    }
  }

  function renderCatalog(animateTransition = false) {
    const grid = document.getElementById('catalogGrid');
    const countText = document.getElementById('catalogCountText');
    const emptyState = document.getElementById('emptyCatalogState');
    const resetBtn = document.getElementById('resetFilterBtn');
    if (!grid) return;

    updateBreadcrumbs();

    let filtered = [...products];

    if (state.selectedCategory !== 'All') {
      filtered = filtered.filter(
        p => p.category.toLowerCase() === state.selectedCategory.toLowerCase()
      );
    }

    if (state.selectedOccasion !== 'All') {
      filtered = filtered.filter(
        p => p.occasion.toLowerCase() === state.selectedOccasion.toLowerCase()
      );
    }

    if (state.searchQuery.trim() !== '') {
      const q = state.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(p => {
        const notesStr = `${p.notes.top} ${p.notes.middle} ${p.notes.base}`.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.occasion.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q) ||
          notesStr.includes(q)
        );
      });
    }

    if (state.sortBy === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (state.sortBy === 'name-asc') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    const isFiltered = state.selectedCategory !== 'All' || state.selectedOccasion !== 'All' || state.searchQuery.trim() !== '' || state.sortBy !== 'default';
    if (resetBtn) {
      resetBtn.classList.toggle('hidden', !isFiltered);
    }

    if (countText) {
      countText.textContent = `Menampilkan ${filtered.length} dari ${products.length} parfum`;
    }

    const paintGrid = () => {
      if (filtered.length === 0) {
        grid.innerHTML = '';
        if (emptyState) emptyState.classList.remove('hidden');
      } else {
        if (emptyState) emptyState.classList.add('hidden');
        grid.innerHTML = filtered.map((item, idx) => createProductCardHTML(item, idx)).join('');
        if (window.lucide) window.lucide.createIcons({ root: grid });
      }
      grid.classList.remove('catalog-updating');
    };

    if (animateTransition) {
      grid.classList.add('catalog-updating');
      setTimeout(paintGrid, 140);
    } else {
      paintGrid();
    }
  }

  function toggleCompareProduct(productId) {
    const idx = state.compareList.indexOf(productId);
    if (idx > -1) {
      state.compareList.splice(idx, 1);
    } else {
      if (state.compareList.length >= 3) {
        showToast('Maksimal 3 parfum dapat dibandingkan sekaligus.', 'error');
        return;
      }
      state.compareList.push(productId);
    }

    updateCompareIndicator();
    renderFeaturedProducts();
    renderCatalog(false);
  }

  function updateCompareIndicator() {
    const btn = document.getElementById('openCompareBarBtn');
    const badge = document.getElementById('compareCountBadge');
    if (!btn || !badge) return;

    badge.textContent = state.compareList.length;
    if (state.compareList.length > 0) {
      btn.classList.remove('hidden');
      btn.classList.add('inline-flex');
    } else {
      btn.classList.add('hidden');
      btn.classList.remove('inline-flex');
    }
  }

  function openCompareModal() {
    const modal = document.getElementById('compareModal');
    const body = document.getElementById('compareBody');
    if (!modal || !body || state.compareList.length === 0) return;

    const selectedProducts = state.compareList
      .map(id => products.find(p => p.id === id))
      .filter(Boolean);

    body.innerHTML = `
      <div class="mb-6">
        <span class="pti-section-eyebrow">Side-by-Side Comparison Matrix</span>
        <h2 id="compareModalTitle" class="font-serif text-3xl font-semibold text-softWhite mt-1">
          Perbandingan Struktur Aroma (${selectedProducts.length} Varian)
        </h2>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr class="border-b border-champagne/30">
              <th class="py-3 pr-4 text-champagne font-semibold w-36">Atribut</th>
              ${selectedProducts.map(p => `
                <th class="py-3 px-4 text-softWhite font-serif text-lg">
                  <div class="flex flex-col items-center text-center">
                    <img src="${p.image}" alt="${p.name}" onerror="handleImageError(this)" class="h-24 w-auto rounded-xl object-cover mb-2" />
                    <span>${p.name}</span>
                  </div>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody class="divide-y divide-white/10">
            <tr>
              <td class="py-3 pr-4 text-mutedText font-medium">Aroma Family</td>
              ${selectedProducts.map(p => `<td class="py-3 px-4 text-center text-champagne font-medium">${p.category}</td>`).join('')}
            </tr>
            <tr>
              <td class="py-3 pr-4 text-mutedText font-medium">Konteks Aktivitas</td>
              ${selectedProducts.map(p => `<td class="py-3 px-4 text-center text-softWhite">${p.occasion}</td>`).join('')}
            </tr>
            <tr>
              <td class="py-3 pr-4 text-mutedText font-medium">Profil Aroma</td>
              ${selectedProducts.map(p => {
                const sp = p.scentProfile || { freshness: 3, warmth: 3, sweetness: 3 };
                return `<td class="py-3 px-4 text-xs text-softWhite">
                  <div class="space-y-1 max-w-[160px] mx-auto">
                    <div class="flex justify-between"><span>Fresh</span><span>${sp.freshness}/5</span></div>
                    <div class="flex justify-between"><span>Warmth</span><span>${sp.warmth}/5</span></div>
                    <div class="flex justify-between"><span>Sweet</span><span>${sp.sweetness}/5</span></div>
                  </div>
                </td>`;
              }).join('')}
            </tr>
            <tr>
              <td class="py-3 pr-4 text-mutedText font-medium">Top Notes</td>
              ${selectedProducts.map(p => `<td class="py-3 px-4 text-center text-softWhite">${p.notes.top}</td>`).join('')}
            </tr>
            <tr>
              <td class="py-3 pr-4 text-mutedText font-medium">Middle Notes</td>
              ${selectedProducts.map(p => `<td class="py-3 px-4 text-center text-softWhite">${p.notes.middle}</td>`).join('')}
            </tr>
            <tr>
              <td class="py-3 pr-4 text-mutedText font-medium">Base Notes</td>
              ${selectedProducts.map(p => `<td class="py-3 px-4 text-center text-softWhite">${p.notes.base}</td>`).join('')}
            </tr>
            <tr>
              <td class="py-3 pr-4 text-mutedText font-medium">Ketahanan</td>
              ${selectedProducts.map(p => `<td class="py-3 px-4 text-center text-champagneLight">${p.longevity}</td>`).join('')}
            </tr>
            <tr>
              <td class="py-3 pr-4 text-mutedText font-medium">Harga</td>
              ${selectedProducts.map(p => `<td class="py-3 px-4 text-center font-serif text-lg font-bold text-champagne">${formatIDR(p.price)}</td>`).join('')}
            </tr>
            <tr>
              <td class="py-4 pr-4"></td>
              ${selectedProducts.map(p => `
                <td class="py-4 px-4 text-center">
                  <button type="button" data-compare-add="${p.id}" class="btn-pti-primary px-4 py-2 text-xs">
                    Add to Cart
                  </button>
                </td>
              `).join('')}
            </tr>
          </tbody>
        </table>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';

    body.querySelectorAll('[data-compare-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        addToCart(btn.dataset.compareAdd);
      });
    });
  }

  function closeCompareModal() {
    const modal = document.getElementById('compareModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  const QUIZ_QUESTIONS = [
    {
      key: 'occasion',
      question: '1. Dalam momen apa parfum ini paling sering Anda gunakan?',
      options: [
        { label: 'Deep Work & Coding di Ruang Ber-AC', value: 'Deep Work', desc: 'Aroma fokus, tenang, dan tidak mengganggu konsentrasi.' },
        { label: 'Meeting Penting & Acara Formal Malam', value: 'Formal & Evening', desc: 'Berkarisma, hangat, dan meninggalkan kesan berwibawa.' },
        { label: 'Aktivitas Harian & Mobilitas Tinggi', value: 'Daily Casual', desc: 'Segar, bersih, dan membangkitkan energi.' }
      ]
    },
    {
      key: 'character',
      question: '2. Karakter aroma mana yang paling menggambarkan diri Anda?',
      options: [
        { label: 'Kayu Hangat & Rempah (Woody / Spicy)', value: 'warm', desc: 'Tegas, matang, dan penuh ketenangan.' },
        { label: 'Citrus Segar & Aromatik (Fresh)', value: 'fresh', desc: 'Jernih, rapi, dan dinamis.' },
        { label: 'Lembut & Kulit Elegan (Soft / Leather)', value: 'smooth', desc: 'Intim, artistik, dan berkelas.' }
      ]
    }
  ];

  function openQuizModal() {
    state.quizStep = 0;
    state.quizAnswers = {};
    renderQuizStep();

    const modal = document.getElementById('quizModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeQuizModal() {
    const modal = document.getElementById('quizModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  function renderQuizStep() {
    const body = document.getElementById('quizBody');
    if (!body) return;

    if (state.quizStep < QUIZ_QUESTIONS.length) {
      const q = QUIZ_QUESTIONS[state.quizStep];
      body.innerHTML = `
        <div>
          <span class="pti-section-eyebrow">Guided Scent Navigation • Langkah ${state.quizStep + 1} dari ${QUIZ_QUESTIONS.length}</span>
          <h2 id="quizModalTitle" class="font-serif text-2xl sm:text-3xl font-semibold text-softWhite mt-2">
            ${q.question}
          </h2>
          <div class="mt-6 space-y-3">
            ${q.options.map(opt => `
              <button type="button" data-quiz-val="${opt.value}" class="w-full text-left p-4 rounded-2xl bg-emeraldDeep/90 border border-white/15 hover:border-champagne transition-all group">
                <p class="font-semibold text-softWhite group-hover:text-champagne transition-colors">${opt.label}</p>
                <p class="text-xs text-mutedText mt-1">${opt.desc}</p>
              </button>
            `).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-quiz-val]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.quizAnswers[q.key] = btn.dataset.quizVal;
          state.quizStep += 1;
          renderQuizStep();
        });
      });
      return;
    }

    let recommended = products.find(p => p.occasion === state.quizAnswers.occasion);
    if (state.quizAnswers.character === 'fresh') {
      recommended = products.find(p => p.category === 'Fresh') || recommended;
    } else if (state.quizAnswers.character === 'smooth') {
      recommended = products.find(p => p.occasion === state.quizAnswers.occasion && (p.category === 'Soft' || p.category === 'Leather')) || products.find(p => p.category === 'Soft');
    } else if (state.quizAnswers.character === 'warm') {
      recommended = products.find(p => p.occasion === state.quizAnswers.occasion && (p.category === 'Woody' || p.category === 'Spicy')) || products.find(p => p.category === 'Woody');
    }
    if (!recommended) recommended = products[0];

    body.innerHTML = `
      <div class="text-center">
        <span class="pti-section-eyebrow">Rekomendasi Personal Anda</span>
        <h2 id="quizModalTitle" class="font-serif text-3xl font-semibold text-softWhite mt-1">
          ${recommended.name}
        </h2>
        <p class="text-xs text-champagne mt-1">${recommended.category} • Cocok untuk ${recommended.occasion}</p>

        <div class="my-6 flex justify-center">
          <img src="${recommended.image}" alt="${recommended.name}" onerror="handleImageError(this)" class="h-48 w-auto rounded-2xl object-cover shadow-luxury" />
        </div>

        <p class="text-mutedText text-sm max-w-md mx-auto leading-relaxed">
          ${recommended.fullDesc}
        </p>

        <div class="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button type="button" id="quizAddCartBtn" class="btn-pti-primary px-6 py-3">
            Add to Cart — ${formatIDR(recommended.price)}
          </button>
          <button type="button" id="quizRestartBtn" class="btn-pti-outline px-6 py-3">
            Ulangi Kuis
          </button>
        </div>
      </div>
    `;

    document.getElementById('quizAddCartBtn')?.addEventListener('click', () => {
      addToCart(recommended.id);
      closeQuizModal();
    });
    document.getElementById('quizRestartBtn')?.addEventListener('click', openQuizModal);
  }

  function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    const modal = document.getElementById('productModal');
    const body = document.getElementById('modalBody');
    if (!product || !modal || !body) return;

    const pyramid = product.pyramidDetails || {
      top: { time: '0 – 30 Menit', desc: 'Kesan pembuka pertama saat semprotan menyentuh kulit.' },
      middle: { time: '1 – 4 Jam', desc: 'Karakter inti aroma yang berkembang setelah fase awal menguap.' },
      base: { time: '4 – 12+ Jam (Dry-Down)', desc: 'Fondasi molekul terberat yang bertahan paling lama.' }
    };

    body.innerHTML = `
      <nav aria-label="Breadcrumb Produk" class="mb-5 flex items-center flex-wrap gap-1.5 text-xs text-mutedText pr-10">
        <span>Katalog</span>
        <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-champagne/60"></i>
        <span class="text-champagne">${product.category}</span>
        <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-champagne/60"></i>
        <span class="text-softWhite font-medium">${product.name}</span>
      </nav>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div class="md:col-span-5">
          <div class="rounded-2xl bg-emeraldDeep/90 border border-champagne/20 p-6 flex flex-col items-center justify-center">
            <img src="${product.image}" alt="${product.name}" onerror="handleImageError(this)" class="h-60 w-auto rounded-2xl object-cover shadow-luxury" />
            <span class="mt-4 text-xs uppercase tracking-[0.2em] text-champagne">${product.concentration}</span>
          </div>

          ${renderScentProfileBars(product.scentProfile)}
        </div>

        <div class="md:col-span-7">
          <div class="flex flex-wrap items-center gap-2 mb-2">
            <span class="pti-badge">${product.category}</span>
            <span class="px-3 py-1 rounded-full bg-emeraldDeep border border-white/10 text-xs text-champagneLight">${product.occasion}</span>
            ${renderStars(product.rating)}
          </div>

          <h2 id="modalTitle" class="font-serif text-3xl sm:text-4xl font-semibold text-softWhite">
            ${product.name}
          </h2>

          <p class="font-serif text-2xl font-bold text-champagne mt-2">
            ${formatIDR(product.price)} <span class="text-xs font-sans font-normal text-mutedText">/ ${product.volume}</span>
          </p>

          <p class="text-mutedText text-sm leading-relaxed mt-3">
            ${product.fullDesc}
          </p>

          <div class="mt-5">
            <div class="flex items-center justify-between mb-2">
              <span class="text-[11px] uppercase tracking-[0.2em] text-champagne font-semibold">Interactive Olfactory Pyramid</span>
              <span class="text-[10px] text-mutedText">Klik lapisan untuk detail fase</span>
            </div>

            <div class="flex flex-col items-center space-y-2">
              <button type="button" data-pyramid-tier="top" class="pyramid-tier active-tier w-[76%] py-2.5 px-4 rounded-t-2xl rounded-b-lg bg-emeraldDeep/90 border border-white/15 text-center cursor-pointer">
                <span class="text-[10px] uppercase tracking-widest text-champagne block">▲ Top Notes</span>
                <span class="text-xs sm:text-sm font-medium text-softWhite">${product.notes.top}</span>
              </button>

              <button type="button" data-pyramid-tier="middle" class="pyramid-tier w-[88%] py-2.5 px-4 rounded-lg bg-emeraldDeep/90 border border-white/15 text-center cursor-pointer">
                <span class="text-[10px] uppercase tracking-widest text-champagne block">◆ Middle / Heart Notes</span>
                <span class="text-xs sm:text-sm font-medium text-softWhite">${product.notes.middle}</span>
              </button>

              <button type="button" data-pyramid-tier="base" class="pyramid-tier w-full py-2.5 px-4 rounded-t-lg rounded-b-2xl bg-emeraldDeep/90 border border-white/15 text-center cursor-pointer">
                <span class="text-[10px] uppercase tracking-widest text-champagne block">■ Base Notes (Dry-Down)</span>
                <span class="text-xs sm:text-sm font-medium text-softWhite">${product.notes.base}</span>
              </button>
            </div>

            <div id="pyramidDetailBox" class="mt-3 p-3.5 rounded-xl bg-emeraldDeep/95 border border-champagne/30 text-xs">
              <p class="text-champagne font-semibold">Fase Penguapan: <span id="pyramidTimeLabel">${pyramid.top.time}</span></p>
              <p id="pyramidDescLabel" class="text-mutedText mt-1 leading-relaxed">${pyramid.top.desc}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 mt-4 text-xs">
            <div class="p-3 rounded-xl bg-emeraldDeep/50 border border-white/5">
              <span class="text-mutedText block">Ketahanan</span>
              <span class="text-softWhite font-semibold mt-0.5 block">${product.longevity}</span>
            </div>
            <div class="p-3 rounded-xl bg-emeraldDeep/50 border border-white/5">
              <span class="text-mutedText block">Sillage / Jejak</span>
              <span class="text-softWhite font-semibold mt-0.5 block">${product.sillage}</span>
            </div>
          </div>

          <div class="mt-6 flex flex-col sm:flex-row gap-3">
            <button type="button" id="modalAddToCartBtn" data-id="${product.id}" class="btn-pti-primary flex-1 py-3.5 px-6">
              <i data-lucide="shopping-bag" class="w-4 h-4"></i>
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';

    if (window.lucide) window.lucide.createIcons({ root: modal });

    const tierButtons = body.querySelectorAll('[data-pyramid-tier]');
    const timeLabel = document.getElementById('pyramidTimeLabel');
    const descLabel = document.getElementById('pyramidDescLabel');

    tierButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const tierKey = btn.dataset.pyramidTier;
        tierButtons.forEach(b => b.classList.remove('active-tier'));
        btn.classList.add('active-tier');
        if (timeLabel && descLabel && pyramid[tierKey]) {
          timeLabel.textContent = pyramid[tierKey].time;
          descLabel.textContent = pyramid[tierKey].desc;
        }
      });
    });

    const modalAddBtn = document.getElementById('modalAddToCartBtn');
    if (modalAddBtn) {
      modalAddBtn.addEventListener('click', () => {
        addToCart(product.id);
        closeProductModal();
      });
    }
  }

  function closeProductModal() {
    const modal = document.getElementById('productModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = state.cart.find(item => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id: product.id, qty: 1 });
    }

    saveCartToStorage();
    updateCartUI();
    showToast(`${product.name} ditambahkan ke keranjang.`);
  }

  function updateCartQuantity(productId, delta) {
    const index = state.cart.findIndex(item => item.id === productId);
    if (index === -1) return;

    state.cart[index].qty += delta;
    if (state.cart[index].qty <= 0) {
      state.cart.splice(index, 1);
    }

    saveCartToStorage();
    updateCartUI();
  }

  function removeFromCart(productId) {
    const product = products.find(p => p.id === productId);
    state.cart = state.cart.filter(item => item.id !== productId);
    saveCartToStorage();
    updateCartUI();
    if (product) {
      showToast(`${product.name} dihapus dari keranjang.`);
    }
  }

  function updateCartUI() {
    const badge = document.getElementById('cartBadge');
    const itemsContainer = document.getElementById('cartItemsContainer');
    const subtotalEl = document.getElementById('cartSubtotal');
    const totalEl = document.getElementById('cartTotal');
    const footerEl = document.getElementById('cartFooter');

    const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
    if (badge) badge.textContent = totalItems;

    if (!itemsContainer) return;

    if (state.cart.length === 0) {
      itemsContainer.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center py-12">
          <div class="w-16 h-16 rounded-full bg-emeraldCard border border-champagne/25 flex items-center justify-center text-champagne/70 mb-4">
            <i data-lucide="shopping-bag" class="w-7 h-7"></i>
          </div>
          <h3 class="font-serif text-2xl text-softWhite">Keranjang Masih Kosong</h3>
          <p class="text-mutedText text-sm mt-2 max-w-xs">
            Jelajahi koleksi parfum PTI dan temukan karakter aroma yang merepresentasikan diri Anda.
          </p>
          <button type="button" id="emptyCartBrowseBtn" class="mt-6 px-6 py-2.5 rounded-full border border-champagne text-champagne text-xs uppercase tracking-widest hover:bg-champagne hover:text-emeraldDeep transition-colors">
            Lihat Koleksi
          </button>
        </div>
      `;
      if (footerEl) footerEl.classList.add('hidden');
      if (window.lucide) window.lucide.createIcons({ root: itemsContainer });

      const browseBtn = document.getElementById('emptyCartBrowseBtn');
      if (browseBtn) {
        browseBtn.addEventListener('click', () => {
          closeCartDrawer();
          document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
        });
      }
      return;
    }

    if (footerEl) footerEl.classList.remove('hidden');

    let subtotal = 0;
    itemsContainer.innerHTML = state.cart.map(cartItem => {
      const product = products.find(p => p.id === cartItem.id);
      if (!product) return '';
      subtotal += product.price * cartItem.qty;

      return `
        <div class="glass-panel rounded-2xl p-4 border border-white/10 flex gap-4 items-center">
          <img src="${product.image}" alt="${product.name}" onerror="handleImageError(this)" class="w-16 h-20 object-cover bg-emeraldDeep/80 rounded-xl p-1 border border-white/5 shrink-0" />
          <div class="flex-1 min-w-0">
            <h4 class="font-serif text-lg font-semibold text-softWhite truncate">${product.name}</h4>
            <p class="text-xs text-champagne font-medium mt-0.5">${formatIDR(product.price)}</p>

            <div class="flex items-center justify-between mt-3">
              <div class="inline-flex items-center rounded-full bg-emeraldDeep border border-white/15">
                <button type="button" data-cart-action="dec" data-id="${product.id}" aria-label="Kurangi jumlah" class="w-7 h-7 flex items-center justify-center text-mutedText hover:text-softWhite">
                  <i data-lucide="minus" class="w-3.5 h-3.5"></i>
                </button>
                <span class="px-2.5 text-xs font-semibold text-softWhite">${cartItem.qty}</span>
                <button type="button" data-cart-action="inc" data-id="${product.id}" aria-label="Tambah jumlah" class="w-7 h-7 flex items-center justify-center text-mutedText hover:text-softWhite">
                  <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                </button>
              </div>

              <button type="button" data-cart-action="remove" data-id="${product.id}" aria-label="Hapus ${product.name}" class="text-mutedText hover:text-red-400 transition-colors p-1">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    if (subtotalEl) subtotalEl.textContent = formatIDR(subtotal);
    if (totalEl) totalEl.textContent = formatIDR(subtotal);
    if (window.lucide) window.lucide.createIcons({ root: itemsContainer });
  }

  function openCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    const panel = document.getElementById('cartPanel');
    if (!drawer || !panel) return;

    drawer.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      panel.classList.remove('translate-x-full');
    });
  }

  function closeCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    const panel = document.getElementById('cartPanel');
    if (!drawer || !panel) return;

    panel.classList.add('translate-x-full');
    document.body.style.overflow = '';
    setTimeout(() => {
      drawer.classList.add('hidden');
    }, 300);
  }

  function renderReviewSlide() {
    const slideEl = document.getElementById('reviewSlide');
    const dotsEl = document.getElementById('reviewDots');
    if (!slideEl || reviews.length === 0) return;

    const current = reviews[state.currentReviewIndex];
    slideEl.style.opacity = '0';

    setTimeout(() => {
      slideEl.innerHTML = `
        <div class="flex justify-center mb-4">
          ${renderStars(current.rating)}
        </div>
        <blockquote class="font-serif text-xl sm:text-2xl md:text-3xl text-softWhite italic leading-relaxed max-w-3xl mx-auto">
          “${current.comment}”
        </blockquote>
        <div class="mt-6">
          <p class="font-semibold text-champagne text-sm sm:text-base">${current.name}</p>
          <p class="text-xs text-mutedText mt-0.5">${current.role} • Varian: ${current.variant}</p>
        </div>
      `;
      slideEl.style.opacity = '1';
      if (window.lucide) window.lucide.createIcons({ root: slideEl });
    }, 150);

    if (dotsEl) {
      dotsEl.innerHTML = reviews.map((_, idx) => {
        const activeClass = idx === state.currentReviewIndex
          ? 'w-6 bg-champagne'
          : 'w-2 bg-white/25 hover:bg-white/45';
        return `<button type="button" data-review-dot="${idx}" aria-label="Pilih ulasan ${idx + 1}" class="h-2 rounded-full transition-all ${activeClass}"></button>`;
      }).join('');
    }
  }

  function initChatbot() {
    const toggleBtn = document.getElementById('toggleChatBtn');
    const closeBtn = document.getElementById('closeChatBtn');
    const chatWindow = document.getElementById('ptiChatWindow');
    const messagesEl = document.getElementById('chatMessages');
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    const quickPrompts = document.getElementById('chatQuickPrompts');

    if (!toggleBtn || !chatWindow || !messagesEl) return;

    function appendMessage(sender, htmlText) {
      const wrap = document.createElement('div');
      wrap.className = sender === 'user'
        ? 'flex justify-end chat-bubble-in'
        : 'flex justify-start chat-bubble-in';

      const bubble = document.createElement('div');
      bubble.className = sender === 'user'
        ? 'max-w-[82%] rounded-2xl rounded-br-sm bg-champagne text-emeraldDeep px-3.5 py-2.5 font-medium leading-relaxed shadow-sm'
        : 'max-w-[88%] rounded-2xl rounded-bl-sm bg-emeraldCard border border-white/10 text-softWhite px-3.5 py-2.5 leading-relaxed';

      bubble.innerHTML = htmlText;
      wrap.appendChild(bubble);
      messagesEl.appendChild(wrap);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function generateBotReply(rawQuery) {
      const q = rawQuery.toLowerCase().trim();

      const matchedProduct = products.find(p => {
        const code = p.id.replace('-', ' ');
        return (
          q.includes(p.id) ||
          q.includes(code) ||
          q.includes(p.name.toLowerCase().split('—')[1]?.trim() || '') ||
          (q.includes('oud') && p.id === 'pti-01') ||
          (q.includes('root access') && p.id === 'pti-01') ||
          (q.includes('cloud mist') && p.id === 'pti-02') ||
          (q.includes('bergamot') && p.id === 'pti-02') ||
          (q.includes('midnight') && p.id === 'pti-03') ||
          (q.includes('compiler') && p.id === 'pti-03') ||
          (q.includes('crimson') && p.id === 'pti-04') ||
          (q.includes('kernel') && p.id === 'pti-04') ||
          (q.includes('velvet') && p.id === 'pti-05') ||
          (q.includes('syntax') && p.id === 'pti-05') ||
          (q.includes('emerald') && p.id === 'pti-06') ||
          (q.includes('protocol') && p.id === 'pti-06')
        );
      });

      if (matchedProduct) {
        return `
          <p class="font-serif text-base font-semibold text-champagne">${matchedProduct.name}</p>
          <p class="text-[11px] text-champagneLight mt-0.5">${matchedProduct.category} • ${matchedProduct.concentration} • <strong>${formatIDR(matchedProduct.price)}</strong></p>
          <p class="mt-1.5 text-mutedText">${matchedProduct.shortDesc}</p>
          <div class="mt-2 pt-2 border-t border-white/10 text-[11px] space-y-0.5">
            <p><strong class="text-champagne">Top:</strong> ${matchedProduct.notes.top}</p>
            <p><strong class="text-champagne">Middle:</strong> ${matchedProduct.notes.middle}</p>
            <p><strong class="text-champagne">Base:</strong> ${matchedProduct.notes.base}</p>
            <p><strong class="text-champagne">Ketahanan:</strong> ${matchedProduct.longevity}</p>
          </div>
        `;
      }

      if (q.includes('varian') || q.includes('daftar') || q.includes('semua') || q.includes('harga') || q.includes('berapa') || q.includes('list')) {
        const listHtml = products.map(p =>
          `<li>• <strong class="text-champagne">${p.name}</strong> (${p.category}) — ${formatIDR(p.price)}</li>`
        ).join('');
        return `
          <p class="mb-1.5">Koleksi lengkap <strong>Parfum PTI</strong> (100 ml Extrait de Parfum):</p>
          <ul class="space-y-1 text-[11px] text-softWhite/95">${listHtml}</ul>
        `;
      }

      if (q.includes('rekomendasi') || q.includes('cocok') || q.includes('kerja') || q.includes('coding') || q.includes('ngoding') || q.includes('kantor') || q.includes('kuliah')) {
        return `
          <p>Untuk aktivitas <strong>Deep Work, Coding, atau Ngantor</strong> di ruangan ber-AC, kami merekomendasikan:</p>
          <ul class="mt-1.5 space-y-1 text-[11px]">
            <li>• <strong class="text-champagne">PTI 05 — Velvet Syntax</strong> (Soft, Vanilla &amp; Cashmere — tenang dan nyaman seharian)</li>
            <li>• <strong class="text-champagne">PTI 04 — Crimson Kernel Spice</strong> (Spicy Saffron &amp; Cinnamon — meningkatkan fokus dan energi)</li>
            <li>• <strong class="text-champagne">PTI 06 — Emerald Protocol</strong> (Fresh Cypress &amp; Mint — bersih dan menyegarkan)</li>
          </ul>
        `;
      }

      if (q.includes('tahan') || q.includes('awet') || q.includes('lama') || q.includes('extrait') || q.includes('konsentrasi')) {
        return `
          <p>Seluruh varian PTI menggunakan formulasi <strong>Extrait de Parfum (28% – 34% fragrance oil)</strong> dengan ketahanan rata-rata <strong>8 hingga 15 jam</strong> di kulit.</p>
        `;
      }

      if (q.includes('wa') || q.includes('whatsapp') || q.includes('tiktok') || q.includes('ig') || q.includes('instagram') || q.includes('sosmed') || q.includes('pesan') || q.includes('beli') || q.includes('order') || q.includes('kontak')) {
        return `
          <p>Anda dapat memesan langsung melalui tombol <strong>Add to Cart</strong> di website ini atau menghubungi kanal resmi kami:</p>
          <ul class="mt-1.5 space-y-1 text-[11px]">
            <li>• <strong>WhatsApp:</strong> <a href="https://wa.me/62895340806586?text=Halo%20PTI%20Parfum%2C%20saya%20ingin%20konsultasi%20atau%20memesan%20parfum%20PTI." target="_blank" rel="noopener noreferrer" class="text-champagne underline">Chat WhatsApp Atelier</a></li>
            <li>• <strong>Instagram:</strong> <a href="https://www.instagram.com/arbiew_" target="_blank" rel="noopener noreferrer" class="text-champagne underline">@arbiew_</a></li>
            <li>• <strong>TikTok:</strong> <a href="https://www.tiktok.com/@arbiedwi" target="_blank" rel="noopener noreferrer" class="text-champagne underline">@arbiedwi</a></li>
          </ul>
        `;
      }

      return `
        <p>Terima kasih atas pertanyaannya! Saya dapat membantu Anda memilih varian dari <strong>6 koleksi Extrait de Parfum PTI</strong>, mengecek <em>notes</em> aroma, harga, ketahanan, hingga kontak <strong>WhatsApp, Instagram, &amp; TikTok</strong> kami.</p>
      `;
    }

    appendMessage(
      'bot',
      'Halo! Saya <strong>PTI Scent Concierge</strong>. Silakan tanyakan rekomendasi parfum sesuai aktivitas Anda, detail <em>notes</em>, harga, atau kontak sosial media kami.'
    );

    toggleBtn.addEventListener('click', () => {
      const isHidden = chatWindow.classList.toggle('hidden');
      if (!isHidden) {
        chatInput?.focus();
        if (window.lucide) window.lucide.createIcons({ root: chatWindow });
      }
    });

    closeBtn?.addEventListener('click', () => {
      chatWindow.classList.add('hidden');
    });

    quickPrompts?.querySelectorAll('[data-chat-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const question = btn.dataset.chatQ;
        appendMessage('user', question);
        setTimeout(() => {
          appendMessage('bot', generateBotReply(question));
        }, 280);
      });
    });

    chatForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;

      appendMessage('user', text.replace(/</g, '&lt;').replace(/>/g, '&gt;'));
      chatInput.value = '';

      setTimeout(() => {
        appendMessage('bot', generateBotReply(text));
      }, 300);
    });
  }

  function setupScrollEffects() {
    const navbar = document.getElementById('navbar');
    const backToTopBtn = document.getElementById('backToTopBtn');
    const progressBar = document.getElementById('scrollProgressBar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = ['beranda', 'featured', 'katalog', 'glosarium', 'tentang', 'sitemap-ia']
      .map(id => document.getElementById(id))
      .filter(Boolean);

    function updateScrollWayfinding() {
      const scrollY = window.scrollY;
      if (navbar) navbar.classList.toggle('scrolled', scrollY > 30);

      if (progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(Math.max((scrollY / docHeight) * 100, 0), 100) : 0;
        progressBar.style.width = `${pct}%`;
      }

      let currentSectionId = 'beranda';
      const offsetPosition = scrollY + 180;
      for (const sec of sections) {
        if (offsetPosition >= sec.offsetTop) {
          currentSectionId = sec.id;
        }
      }

      navLinks.forEach(link => {
        const href = link.getAttribute('href');
        link.classList.toggle('active-nav', href === `#${currentSectionId}`);
      });

      if (backToTopBtn) {
        if (scrollY > 450) {
          backToTopBtn.classList.remove('hidden');
          backToTopBtn.classList.add('flex');
        } else {
          backToTopBtn.classList.add('hidden');
          backToTopBtn.classList.remove('flex');
        }
      }
    }

    window.addEventListener('scroll', updateScrollWayfinding, { passive: true });
    updateScrollWayfinding();

    backToTopBtn?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });

      revealEls.forEach(el => observer.observe(el));
    } else {
      revealEls.forEach(el => el.classList.add('is-visible'));
    }
  }

  function bindEvents() {
    ['featuredGrid', 'catalogGrid'].forEach(gridId => {
      const grid = document.getElementById(gridId);
      if (!grid) return;

      grid.addEventListener('click', (e) => {
        const actionTarget = e.target.closest('[data-action]');
        if (!actionTarget) return;
        e.stopPropagation();

        const action = actionTarget.dataset.action;
        const id = actionTarget.dataset.id;
        if (action === 'add') addToCart(id);
        else if (action === 'detail') openProductModal(id);
        else if (action === 'compare') toggleCompareProduct(id);
      });
    });

    document.querySelectorAll('[data-sitemap-trigger]').forEach(node => {
      node.addEventListener('click', () => {
        const target = node.dataset.sitemapTrigger;
        if (target === 'quiz') openQuizModal();
        else if (target === 'pyramid') openProductModal('pti-01');
        else if (target === 'cart') openCartDrawer();
      });
    });

    const filterContainer = document.getElementById('categoryFilters');
    if (filterContainer) {
      filterContainer.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === state.selectedCategory);
      });

      filterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;

        state.selectedCategory = btn.dataset.category;
        filterContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        savePrefsToStorage();
        renderCatalog(true);
      });
    }

    const occasionContainer = document.getElementById('occasionFilters');
    if (occasionContainer) {
      occasionContainer.querySelectorAll('.occasion-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.occasion === state.selectedOccasion);
      });

      occasionContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.occasion-btn');
        if (!btn) return;

        state.selectedOccasion = btn.dataset.occasion;
        occasionContainer.querySelectorAll('.occasion-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        savePrefsToStorage();
        renderCatalog(true);
      });
    }

    const catalogSearchInput = document.getElementById('catalogSearchInput');
    const quickSearchInput = document.getElementById('quickSearchInput');
    const quickSearchResults = document.getElementById('quickSearchResults');

    function renderQuickSuggestions(query) {
      if (!quickSearchResults) return;
      const q = query.trim().toLowerCase();
      if (!q) {
        quickSearchResults.classList.add('hidden');
        quickSearchResults.innerHTML = '';
        return;
      }

      const matches = products.filter(p => {
        const notesStr = `${p.notes.top} ${p.notes.middle} ${p.notes.base}`.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || notesStr.includes(q);
      });

      quickSearchResults.classList.remove('hidden');
      if (matches.length === 0) {
        quickSearchResults.innerHTML = `<p class="text-xs text-mutedText py-2">Tidak ditemukan varian untuk "${query}".</p>`;
        return;
      }

      quickSearchResults.innerHTML = matches.map(m => `
        <button type="button" data-suggest-id="${m.id}" class="w-full flex items-center justify-between p-2 rounded-xl hover:bg-emeraldCard text-left transition-colors">
          <div>
            <p class="text-sm font-medium text-softWhite">${m.name}</p>
            <p class="text-[11px] text-mutedText">${m.category} • ${m.notes.top}</p>
          </div>
          <span class="text-xs font-semibold text-champagne">${formatIDR(m.price)}</span>
        </button>
      `).join('');

      quickSearchResults.querySelectorAll('[data-suggest-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          document.getElementById('navSearchBar')?.classList.add('hidden');
          openProductModal(btn.dataset.suggestId);
        });
      });
    }

    function handleSearchChange(value, scrollToCatalog = false) {
      state.searchQuery = value;
      if (catalogSearchInput && catalogSearchInput.value !== value) catalogSearchInput.value = value;
      if (quickSearchInput && quickSearchInput.value !== value) quickSearchInput.value = value;
      renderQuickSuggestions(value);
      renderCatalog(false);
      if (scrollToCatalog) {
        document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
      }
    }

    catalogSearchInput?.addEventListener('input', (e) => handleSearchChange(e.target.value, false));
    quickSearchInput?.addEventListener('input', (e) => handleSearchChange(e.target.value, false));
    quickSearchInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSearchChange(e.target.value, true);
        document.getElementById('navSearchBar')?.classList.add('hidden');
      }
    });

    const navSearchBtn = document.getElementById('navSearchBtn');
    const navSearchBar = document.getElementById('navSearchBar');
    const closeQuickSearch = document.getElementById('closeQuickSearch');

    navSearchBtn?.addEventListener('click', () => {
      navSearchBar?.classList.toggle('hidden');
      if (!navSearchBar?.classList.contains('hidden')) quickSearchInput?.focus();
    });
    closeQuickSearch?.addEventListener('click', () => navSearchBar?.classList.add('hidden'));

    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
      sortSelect.value = state.sortBy;
      sortSelect.addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        savePrefsToStorage();
        renderCatalog(true);
      });
    }

    ['resetFilterBtn', 'emptyResetBtn'].forEach(btnId => {
      document.getElementById(btnId)?.addEventListener('click', () => {
        state.selectedCategory = 'All';
        state.selectedOccasion = 'All';
        state.searchQuery = '';
        state.sortBy = 'default';
        if (catalogSearchInput) catalogSearchInput.value = '';
        if (quickSearchInput) quickSearchInput.value = '';
        if (sortSelect) sortSelect.value = 'default';
        filterContainer?.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.category === 'All'));
        occasionContainer?.querySelectorAll('.occasion-btn').forEach(b => b.classList.toggle('active', b.dataset.occasion === 'All'));
        savePrefsToStorage();
        renderCatalog(true);
      });
    });

    ['openQuizNavBtn', 'openQuizHeroBtn', 'openQuizMobileBtn', 'emptyQuizBtn'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => {
        document.getElementById('mobileNav')?.classList.add('hidden');
        openQuizModal();
      });
    });
    document.getElementById('closeQuizBtn')?.addEventListener('click', closeQuizModal);
    document.getElementById('quizBackdrop')?.addEventListener('click', closeQuizModal);

    document.getElementById('openCompareBarBtn')?.addEventListener('click', openCompareModal);
    document.getElementById('closeCompareBtn')?.addEventListener('click', closeCompareModal);
    document.getElementById('compareBackdrop')?.addEventListener('click', closeCompareModal);

    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    mobileMenuBtn?.addEventListener('click', () => {
      const isHidden = mobileNav?.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
    });
    mobileNav?.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.add('hidden');
        mobileMenuBtn?.setAttribute('aria-expanded', 'false');
      });
    });

    document.getElementById('closeModalBtn')?.addEventListener('click', closeProductModal);
    document.getElementById('modalBackdrop')?.addEventListener('click', closeProductModal);

    document.getElementById('cartOpenBtn')?.addEventListener('click', openCartDrawer);
    document.getElementById('cartCloseBtn')?.addEventListener('click', closeCartDrawer);
    document.getElementById('cartBackdrop')?.addEventListener('click', closeCartDrawer);

    document.getElementById('cartItemsContainer')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cart-action]');
      if (!btn) return;
      const action = btn.dataset.cartAction;
      const id = btn.dataset.id;
      if (action === 'inc') updateCartQuantity(id, 1);
      if (action === 'dec') updateCartQuantity(id, -1);
      if (action === 'remove') removeFromCart(id);
    });

    try {
      const savedCustomer = JSON.parse(localStorage.getItem('pti_parfum_customer_v1') || '{}');
      if (savedCustomer.name && document.getElementById('checkoutName')) document.getElementById('checkoutName').value = savedCustomer.name;
      if (savedCustomer.phone && document.getElementById('checkoutPhone')) document.getElementById('checkoutPhone').value = savedCustomer.phone;
      if (savedCustomer.address && document.getElementById('checkoutAddress')) document.getElementById('checkoutAddress').value = savedCustomer.address;
    } catch (_) {}

    document.getElementById('checkoutDemoBtn')?.addEventListener('click', () => {
      if (state.cart.length === 0) return;

      const nameInput = document.getElementById('checkoutName');
      const phoneInput = document.getElementById('checkoutPhone');
      const addressInput = document.getElementById('checkoutAddress');
      const noteInput = document.getElementById('checkoutNote');

      const customerName = nameInput?.value.trim() || '';
      const customerPhone = phoneInput?.value.trim() || '';
      const customerAddress = addressInput?.value.trim() || '';
      const customerNote = noteInput?.value.trim() || '';

      if (!customerName) {
        showToast('Mohon isi Nama Lengkap Penerima terlebih dahulu.', 'error');
        nameInput?.focus();
        return;
      }
      if (!customerPhone) {
        showToast('Mohon isi Nomor WhatsApp Aktif terlebih dahulu.', 'error');
        phoneInput?.focus();
        return;
      }
      if (!customerAddress) {
        showToast('Mohon isi Alamat Lengkap Pengiriman terlebih dahulu.', 'error');
        addressInput?.focus();
        return;
      }

      try {
        localStorage.setItem('pti_parfum_customer_v1', JSON.stringify({
          name: customerName,
          phone: customerPhone,
          address: customerAddress
        }));
      } catch (_) {}

      const lines = state.cart.map(item => {
        const p = products.find(prod => prod.id === item.id);
        return p ? `- ${p.name} (${item.qty}x) = ${formatIDR(p.price * item.qty)}` : '';
      }).filter(Boolean);

      const total = state.cart.reduce((sum, item) => {
        const p = products.find(prod => prod.id === item.id);
        return sum + (p ? p.price * item.qty : 0);
      }, 0);

      const noteLine = customerNote ? `\nCatatan: ${customerNote}` : '';
      const waMessage =
        `Halo PTI Parfum, saya ingin melakukan pemesanan:\n\n` +
        `*Detail Pesanan:*\n${lines.join('\n')}\n` +
        `*Total Estimasi:* ${formatIDR(total)}\n\n` +
        `*Data Pengiriman:*\n` +
        `Nama: ${customerName}\n` +
        `No. WA: ${customerPhone}\n` +
        `Alamat: ${customerAddress}${noteLine}`;

      const waText = encodeURIComponent(waMessage);
      window.open(`https://wa.me/62895340806586?text=${waText}`, '_blank', 'noopener,noreferrer');
      showToast('Mengarahkan pesanan & alamat pengiriman ke WhatsApp...');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeProductModal();
        closeCartDrawer();
        closeQuizModal();
        closeCompareModal();
      }
    });

    document.getElementById('prevReviewBtn')?.addEventListener('click', () => {
      state.currentReviewIndex = (state.currentReviewIndex - 1 + reviews.length) % reviews.length;
      renderReviewSlide();
    });
    document.getElementById('nextReviewBtn')?.addEventListener('click', () => {
      state.currentReviewIndex = (state.currentReviewIndex + 1) % reviews.length;
      renderReviewSlide();
    });
    document.getElementById('reviewDots')?.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-review-dot]');
      if (!dot) return;
      state.currentReviewIndex = Number(dot.dataset.reviewDot);
      renderReviewSlide();
    });

    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterEmail = document.getElementById('newsletterEmail');
    const newsletterFeedback = document.getElementById('newsletterFeedback');

    newsletterForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailVal = newsletterEmail.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (!emailVal || !emailRegex.test(emailVal)) {
        newsletterFeedback.textContent = 'Mohon masukkan format alamat email yang valid (contoh: nama@domain.com).';
        newsletterFeedback.className = 'text-xs mt-3 min-h-[18px] text-red-400';
        newsletterEmail.focus();
        return;
      }

      try {
        localStorage.setItem(STORAGE_KEYS.NEWSLETTER, JSON.stringify({
          email: emailVal,
          subscribedAt: new Date().toISOString()
        }));
      } catch (_) {}

      newsletterFeedback.textContent = `Preferensi berlangganan untuk ${emailVal} berhasil disimpan secara lokal.`;
      newsletterFeedback.className = 'text-xs mt-3 min-h-[18px] text-champagne';
      newsletterEmail.value = '';
      showToast('Email berhasil dicatat di daftar Private Circle lokal.');
    });
  }

  function init() {
    loadStateFromStorage();
    renderFeaturedProducts();
    renderCatalog(false);
    updateCartUI();
    renderReviewSlide();
    setupScrollEffects();
    bindEvents();
    initChatbot();

    if (window.lucide) {
      window.lucide.createIcons();
    }

    const loader = document.getElementById('pageLoader');
    if (loader) {
      setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => loader.remove(), 500);
      }, 350);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

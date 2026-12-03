import { MOMAID_PRODUCTS, MOMAID_MATERIALS, MOMAID_MOODS } from './data.js';

// ============================================================================
// State & Persistence
// ============================================================================
const STORAGE_KEYS = {
  cart: 'momaid_atelier_cart_v2',
  wishlist: 'momaid_atelier_wishlist_v2',
  promo: 'momaid_atelier_promo_v2'
};

const state = {
  search: '',
  category: 'all',
  mood: 'all',
  coverage: 'all',
  size: 'all',
  fabricId: 'all',
  sort: 'featured',
  activeMaterialId: MOMAID_MATERIALS[0].id,
  promoCode: loadJSON(STORAGE_KEYS.promo, null),
  cart: loadJSON(STORAGE_KEYS.cart, []),
  wishlist: loadJSON(STORAGE_KEYS.wishlist, []),
  activeModalProduct: null,
  activeModalColor: '',
  activeModalSize: '',
  activeModalPhoto: 'model',
  cardColorMap: {}
};

function getColorMedia(product, colorName) {
  const chosen =
    product.colors.find((c) => c.name === colorName) || product.colors[0];
  return {
    colorObj: chosen,
    image: chosen?.image || product.image,
    flatImage: chosen?.flatImage || product.flatImage || null,
    isFlat: Boolean(chosen?.isFlat)
  };
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(state.cart));
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(state.wishlist));
    localStorage.setItem(STORAGE_KEYS.promo, JSON.stringify(state.promoCode));
  } catch {
    // Ignore storage errors in private mode
  }
}

const formatVND = (amount) =>
  new Intl.NumberFormat('vi-VN').format(Math.round(amount)) + '₫';

const FREESHIP_THRESHOLD = 999000;

function escapeHTML(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// ============================================================================
// DOM References
// ============================================================================
const els = {
  searchInput: document.getElementById('catalog-search'),
  coverageSelect: document.getElementById('coverage-select'),
  moodSelect: document.getElementById('mood-select'),
  sizeSelect: document.getElementById('size-select'),
  sortSelect: document.getElementById('catalog-sort'),
  productGrid: document.getElementById('product-grid'),
  emptyState: document.getElementById('empty-state'),
  resultsCount: document.getElementById('results-count'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  materialTabs: document.getElementById('material-tabs'),
  materialStage: document.getElementById('material-stage'),
  moodsGrid: document.getElementById('moods-grid'),
  cartCount: document.getElementById('cart-count'),
  wishlistCount: document.getElementById('wishlist-count'),
  toastRegion: document.getElementById('toast-region'),

  // Native Dialogs
  productDialog: document.getElementById('product-dialog'),
  productModalKicker: document.getElementById('product-modal-kicker'),
  productModalBody: document.getElementById('product-modal-body'),

  sizeDialog: document.getElementById('size-dialog'),
  bustRange: document.getElementById('bust-range'),
  waistRange: document.getElementById('waist-range'),
  hipRange: document.getElementById('hip-range'),
  bustOutput: document.getElementById('bust-output'),
  waistOutput: document.getElementById('waist-output'),
  hipOutput: document.getElementById('hip-output'),
  recommendedSize: document.getElementById('recommended-size'),
  recommendedHeadline: document.getElementById('recommended-headline'),
  recommendedNote: document.getElementById('recommended-note'),
  applySizeFilterBtn: document.getElementById('apply-size-filter-btn'),
  applySizeLabel: document.getElementById('apply-size-label'),

  cartDialog: document.getElementById('cart-dialog'),
  freeshipBar: document.getElementById('freeship-bar'),
  cartDrawerBody: document.getElementById('cart-drawer-body'),
  cartDrawerFooter: document.getElementById('cart-drawer-footer'),

  wishlistDialog: document.getElementById('wishlist-dialog'),
  wishlistDrawerBody: document.getElementById('wishlist-drawer-body'),

  mobileNavDialog: document.getElementById('mobile-nav-dialog')
};

// ============================================================================
// Modern Web Guidance Fallback: <dialog closedby="any"> Light-Dismiss
// ============================================================================
function installLightDismissFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) dialog.close();
      pressedOutside = false;
    });
  }
}

// ============================================================================
// Subtle Toast Feedback
// ============================================================================
let toastTimer = null;
function showToast(message) {
  els.toastRegion.innerHTML = `<div class="toast-item">${escapeHTML(message)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toastRegion.innerHTML = '';
  }, 2600);
}

// ============================================================================
// Catalog Filtering, Sorting & View-Transitioned Rendering
// ============================================================================
function getFilteredProducts() {
  const q = state.search.trim().toLowerCase();

  let list = MOMAID_PRODUCTS.filter((p) => {
    if (state.category !== 'all' && p.category !== state.category) return false;
    if (state.mood !== 'all' && p.mood !== state.mood) return false;
    if (state.coverage !== 'all' && p.coverage !== state.coverage) return false;
    if (state.size !== 'all' && !p.sizes.includes(state.size)) return false;
    if (state.fabricId !== 'all' && p.fabricId !== state.fabricId) return false;

    if (q) {
      const haystack = [
        p.name,
        p.subtitle,
        p.categoryLabel,
        p.moodLabel,
        p.coverageLabel,
        p.fabricShort,
        p.fitSpecs.fabric,
        p.fitSpecs.silhouette,
        p.description
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  list = [...list];
  switch (state.sort) {
    case 'bestseller':
      list.sort((a, b) => b.soldCount - a.soldCount);
      break;
    case 'price-asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list.sort((a, b) => b.price - a.price);
      break;
    default:
      list.sort(
        (a, b) =>
          Number(b.isFeatured) * 2 +
          Number(b.isNew) -
          (Number(a.isFeatured) * 2 + Number(a.isNew))
      );
  }
  return list;
}

function hasActiveFilters() {
  return (
    state.search.trim() !== '' ||
    state.category !== 'all' ||
    state.mood !== 'all' ||
    state.coverage !== 'all' ||
    state.size !== 'all' ||
    state.fabricId !== 'all'
  );
}

function syncFilterUI() {
  document.querySelectorAll('[data-filter-type="category"]').forEach((btn) => {
    btn.classList.toggle('is-active', state.category === btn.dataset.value);
  });
  els.coverageSelect.value = state.coverage;
  els.moodSelect.value = state.mood;
  els.sizeSelect.value = state.size;
  els.sortSelect.value = state.sort;
  els.resetFiltersBtn.hidden = !hasActiveFilters();
}

function renderCatalogDOM() {
  const items = getFilteredProducts();
  syncFilterUI();

  const fabricObj = MOMAID_MATERIALS.find((m) => m.id === state.fabricId);
  const fabricSuffix = fabricObj ? ` · Chất liệu: <strong>${escapeHTML(fabricObj.name)}</strong>` : '';
  els.resultsCount.innerHTML = `Hiển thị <strong>${items.length}</strong> / ${MOMAID_PRODUCTS.length} thiết kế${fabricSuffix}`;

  if (items.length === 0) {
    els.productGrid.innerHTML = '';
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;
  els.productGrid.innerHTML = items
    .map((p) => {
      const saved = state.wishlist.includes(p.id);
      const activeColorName = state.cardColorMap[p.id] || p.colors[0].name;
      const media = getColorMedia(p, activeColorName);
      const showHoverFlat = media.flatImage && media.flatImage !== media.image;

      return `
        <article class="product-card" style="view-transition-name: card-${p.id}" data-product-card="${p.id}">
          <div class="card-media ${media.isFlat ? 'is-flat-stage' : ''}">
            <button
              type="button"
              class="card-img-btn"
              data-open-product="${p.id}"
              aria-label="Xem chi tiết ${escapeHTML(p.name)} màu ${escapeHTML(activeColorName)}"
            >
              <img
                src="${media.image}"
                alt="${escapeHTML(p.name)} màu ${escapeHTML(activeColorName)} — ${escapeHTML(p.subtitle)}"
                class="card-img ${media.isFlat ? 'is-flat' : ''}"
                width="600"
                height="800"
                loading="lazy"
              />
              ${
                showHoverFlat
                  ? `<img
                      src="${media.flatImage}"
                      alt="Ảnh sản phẩm ${escapeHTML(p.name)} màu ${escapeHTML(activeColorName)}"
                      class="card-img-flat"
                      width="600"
                      height="800"
                      loading="lazy"
                    />`
                  : ''
              }
            </button>

            ${p.isNew ? '<span class="card-new-tag">New Arrival</span>' : ''}

            <button
              type="button"
              class="wishlist-btn ${saved ? 'is-saved' : ''}"
              data-toggle-wishlist="${p.id}"
              aria-label="${saved ? 'Bỏ lưu' : 'Lưu'} ${escapeHTML(p.name)}"
              aria-pressed="${saved}"
            >
              ${saved ? '♥' : '♡'}
            </button>

            <div class="quick-size-bar">
              <span class="quick-size-label">Thêm nhanh size</span>
              <div class="quick-size-row">
                ${p.sizes
                  .map(
                    (sz) => `
                  <button
                    type="button"
                    class="quick-size-btn"
                    data-quick-add="${p.id}"
                    data-size="${sz}"
                    aria-label="Thêm ${escapeHTML(p.name)} size ${sz} vào giỏ"
                  >${sz}</button>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div class="card-info">
            <div class="card-top-line">
              <button type="button" class="card-title-btn" data-open-product="${p.id}">
                <h3 class="card-title">${escapeHTML(p.name)}</h3>
              </button>
              <span class="card-price">${formatVND(p.price)}</span>
            </div>

            <p class="card-subtitle">${escapeHTML(p.subtitle)}</p>

            <div class="card-bottom-meta">
              <span class="card-fabric-note">${escapeHTML(p.fabricShort)}</span>
              <div class="color-dots" role="group" aria-label="Chọn màu ${escapeHTML(p.name)}">
                ${p.colors
                  .map((c) => {
                    const isSelected = c.name === activeColorName;
                    return `
                      <button
                        type="button"
                        class="color-dot-btn ${isSelected ? 'is-selected' : ''}"
                        data-card-color-product="${p.id}"
                        data-card-color="${escapeHTML(c.name)}"
                        style="--swatch:${c.hex}"
                        title="${escapeHTML(c.name)}"
                        aria-label="Xem màu ${escapeHTML(c.name)}"
                        aria-pressed="${isSelected}"
                      ></button>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function updateCatalog(useTransition = true) {
  if (useTransition && document.startViewTransition) {
    document.startViewTransition(() => renderCatalogDOM());
  } else {
    renderCatalogDOM();
  }
}

// ============================================================================
// Interactive Material Atelier Explorer (Chất liệu & Chế tác)
// ============================================================================
function renderMaterials() {
  const active =
    MOMAID_MATERIALS.find((m) => m.id === state.activeMaterialId) ||
    MOMAID_MATERIALS[0];

  els.materialTabs.innerHTML = MOMAID_MATERIALS.map(
    (m) => `
      <button
        type="button"
        role="tab"
        aria-selected="${m.id === active.id}"
        class="material-tab-btn ${m.id === active.id ? 'is-active' : ''}"
        data-select-material="${m.id}"
      >
        <span class="mat-index">${m.index}</span>
        <span class="mat-tab-titles">
          <strong>${escapeHTML(m.name)}</strong>
          <span>${escapeHTML(m.viName)}</span>
        </span>
        <span class="mat-arrow" aria-hidden="true">→</span>
      </button>
    `
  ).join('');

  const matchingCount = MOMAID_PRODUCTS.filter(
    (p) => p.fabricId === active.id
  ).length;

  els.materialStage.innerHTML = `
    <div class="stage-top-grid">
      <div
        class="fabric-swatch-visual swatch-${active.swatchStyle}"
        role="img"
        aria-label="Mẫu chất liệu ${escapeHTML(active.name)}"
      ></div>
      <div>
        <span class="stage-comp">${escapeHTML(active.composition)}</span>
        <h3 class="stage-title">${escapeHTML(active.name)}</h3>
        <p class="stage-vi">${escapeHTML(active.viName)}</p>
        <p class="stage-summary">${escapeHTML(active.summary)}</p>
      </div>
    </div>

    <ul class="stage-highlights">
      ${active.highlights.map((h) => `<li>${escapeHTML(h)}</li>`).join('')}
    </ul>

    <div class="stage-footer">
      <p class="stage-care">Chăm sóc: ${escapeHTML(active.careNote)}</p>
      <button
        type="button"
        class="btn-ivory"
        data-quick-filter="fabricId:${active.id}"
      >
        Xem ${matchingCount} thiết kế chất liệu này →
      </button>
    </div>
  `;
}

function renderMoods() {
  els.moodsGrid.innerHTML = MOMAID_MOODS.map(
    (m) => `
      <article class="mood-card">
        <button
          type="button"
          class="mood-photo-btn"
          data-quick-filter="mood:${m.moodFilter}"
          aria-label="Khám phá sắc thái ${escapeHTML(m.title)}"
        >
          <img
            src="${m.image}"
            alt="${escapeHTML(m.title)} — ${escapeHTML(m.subtitle)}"
            class="mood-img"
            width="600"
            height="800"
            loading="lazy"
          />
          <span class="mood-numeral" aria-hidden="true">${m.numeral}</span>
        </button>
        <span class="mood-kicker">${escapeHTML(m.kicker)}</span>
        <h3 class="mood-title">${escapeHTML(m.title)}</h3>
        <p class="mood-sub">${escapeHTML(m.subtitle)}</p>
        <button type="button" class="mood-link" data-quick-filter="mood:${m.moodFilter}">
          Khám phá sắc thái →
        </button>
      </article>
    `
  ).join('');
}

// ============================================================================
// Product Quick-View Modal
// ============================================================================
function openProductModal(productId) {
  const p = MOMAID_PRODUCTS.find((item) => item.id === productId);
  if (!p) return;

  state.activeModalProduct = p;
  state.activeModalColor = state.cardColorMap[p.id] || p.colors[0].name;
  state.activeModalSize = p.sizes.includes('S') ? 'S' : p.sizes[0];
  state.activeModalPhoto = 'model';

  els.productModalKicker.textContent = `${p.categoryLabel.toUpperCase()} · ${p.moodLabel.toUpperCase()}`;
  renderProductModalBody();
  els.productDialog.showModal();
  els.productModalBody.scrollTop = 0;
}

function renderProductModalBody() {
  const p = state.activeModalProduct;
  if (!p) return;
  const saved = state.wishlist.includes(p.id);
  const media = getColorMedia(p, state.activeModalColor);
  const hasSeparateFlat = media.flatImage && media.flatImage !== media.image;
  const showingFlat =
    (state.activeModalPhoto === 'flat' && hasSeparateFlat) || media.isFlat;
  const mainPhotoSrc =
    state.activeModalPhoto === 'flat' && hasSeparateFlat
      ? media.flatImage
      : media.image;

  els.productModalBody.innerHTML = `
    <div class="modal-gallery">
      <div class="modal-photo-stage ${showingFlat ? 'is-flat' : ''}">
        <img
          src="${mainPhotoSrc}"
          alt="${escapeHTML(p.name)} màu ${escapeHTML(state.activeModalColor)}"
          class="modal-photo"
          width="600"
          height="800"
        />
      </div>
      ${
        hasSeparateFlat
          ? `
        <div class="modal-photo-thumbs" role="group" aria-label="Chuyển góc xem ảnh sản phẩm">
          <button
            type="button"
            class="photo-thumb-btn ${state.activeModalPhoto !== 'flat' ? 'is-active' : ''}"
            data-modal-photo="model"
          >
            <img src="${media.image}" alt="Ảnh lookbook ${escapeHTML(p.name)}" width="56" height="72" />
            <span>Lookbook</span>
          </button>
          <button
            type="button"
            class="photo-thumb-btn ${state.activeModalPhoto === 'flat' ? 'is-active' : ''}"
            data-modal-photo="flat"
          >
            <img src="${media.flatImage}" alt="Ảnh sản phẩm ${escapeHTML(p.name)}" width="56" height="72" />
            <span>Flat-lay</span>
          </button>
        </div>
      `
          : ''
      }
    </div>

    <div>
      <h1 id="product-modal-title" class="modal-serif-h1">${escapeHTML(p.name)}</h1>
      <p class="modal-desc">${escapeHTML(p.subtitle)}</p>

      <div class="modal-price-line">
        <span class="modal-price-val">${formatVND(p.price)}</span>
        <span class="modal-fabric-tag">✧ ${escapeHTML(p.fabricShort)}</span>
      </div>

      <p class="modal-desc">${escapeHTML(p.description)}</p>

      <div class="modal-group">
        <div class="modal-group-head">
          <span>Màu sắc: <strong>${escapeHTML(state.activeModalColor)}</strong></span>
        </div>
        <div class="swatch-row">
          ${p.colors
            .map(
              (c) => `
            <button
              type="button"
              class="swatch-pill ${c.name === state.activeModalColor ? 'is-selected' : ''}"
              data-select-color="${escapeHTML(c.name)}"
            >
              <span class="color-dot" style="background:${c.hex}"></span>
              <span>${escapeHTML(c.name)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="modal-group">
        <div class="modal-group-head">
          <span>Kích cỡ: <strong>${state.activeModalSize}</strong></span>
          <button type="button" class="inline-link is-accent" id="modal-open-size-btn">
            Tư vấn chọn size →
          </button>
        </div>
        <div class="size-picker-row">
          ${p.sizes
            .map(
              (sz) => `
            <button
              type="button"
              class="size-option-btn ${sz === state.activeModalSize ? 'is-selected' : ''}"
              data-select-size="${sz}"
            >${sz}</button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="modal-cta-row">
        <button type="button" class="btn-noir" id="modal-add-to-cart">
          Thêm vào giỏ · ${formatVND(p.price)}
        </button>
        <button
          type="button"
          class="btn-outline"
          data-toggle-wishlist="${p.id}"
          aria-label="${saved ? 'Bỏ lưu yêu thích' : 'Lưu yêu thích'}"
        >
          ${saved ? '♥ Đã lưu' : '♡ Lưu'}
        </button>
      </div>
    </div>
  `;
}

// ============================================================================
// Size Chart & 3-Vòng Fit Consultant (Official Mơmaid B / W / H cm)
// ============================================================================
const SIZE_PROFILES = {
  S: {
    headline: 'Size S dành cho bạn',
    specs: 'Vòng 1: 74–82cm · Vòng 2: <64cm · Vòng 3: <92cm.'
  },
  M: {
    headline: 'Size M dành cho bạn',
    specs: 'Vòng 1: 82–88cm · Vòng 2: 64–68cm · Vòng 3: <94cm.'
  },
  L: {
    headline: 'Size L dành cho bạn',
    specs: 'Vòng 1: 88–96cm · Vòng 2: <72cm · Vòng 3: <96cm.'
  }
};

function computeRecommendedSize() {
  const bust = Number(els.bustRange.value);
  const waist = Number(els.waistRange.value);
  const hip = Number(els.hipRange.value);
  const pref =
    document.querySelector('input[name="fit-pref"]:checked')?.value || 'snug';

  els.bustOutput.textContent = `${bust} cm`;
  els.waistOutput.textContent = `${waist} cm`;
  els.hipOutput.textContent = `${hip} cm`;

  // Map each measurement to 0 (S), 1 (M), or 2 (L) per official Mơmaid chart
  const bustIdx = bust <= 82 ? 0 : bust <= 88 ? 1 : 2;
  const waistIdx = waist < 64 ? 0 : waist <= 68 ? 1 : 2;
  const hipIdx = hip < 92 ? 0 : hip < 94 ? 1 : 2;

  const maxIdx = Math.max(bustIdx, waistIdx, hipIdx);
  const minIdx = Math.min(bustIdx, waistIdx, hipIdx);

  // If user prefers comfy fit and sits right at upper edge of S or M, size up
  const nearUpperEdge =
    (maxIdx === 0 && (bust >= 81 || waist >= 63 || hip >= 91)) ||
    (maxIdx === 1 && (bust >= 87 || waist >= 67 || hip >= 93));

  const finalIdx = pref === 'comfy' && nearUpperEdge ? Math.min(2, maxIdx + 1) : maxIdx;
  const sizes = ['S', 'M', 'L'];
  const size = sizes[finalIdx];

  const info = SIZE_PROFILES[size];
  const mixedTip =
    maxIdx !== minIdx
      ? ' Số đo 3 vòng nằm giữa 2 size nên Mơmaid ưu tiên size vừa vòng lớn nhất để không bị cấn hay hằn da.'
      : ' Phom ôm gọn, tôn trọn đường cong tự nhiên.';

  els.recommendedSize.textContent = size;
  els.recommendedHeadline.textContent = info.headline;
  els.recommendedNote.textContent = info.specs + mixedTip;
  els.applySizeLabel.textContent = size;
  els.applySizeFilterBtn.dataset.recommendedSize = size;

  // Highlight active column in the official size chart table
  document.querySelectorAll('[data-size-col]').forEach((cell) => {
    cell.classList.toggle('is-active-col', cell.dataset.sizeCol === size);
  });
}

// ============================================================================
// Shopping Bag & Wishlist
// ============================================================================
function addToCart(productId, size, color) {
  const p = MOMAID_PRODUCTS.find((item) => item.id === productId);
  if (!p) return;
  const chosenSize = size || p.sizes[0];
  const chosenColor = color || p.colors[0].name;
  const key = `${p.id}__${chosenSize}__${chosenColor}`;

  const existing = state.cart.find((item) => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      key,
      id: p.id,
      size: chosenSize,
      color: chosenColor,
      qty: 1
    });
  }

  saveState();
  updateBadges();
  renderCartDrawer();
  showToast(`✧ Đã thêm ${p.name} (Size ${chosenSize}) vào giỏ hàng`);
}

function updateCartQty(key, delta) {
  const item = state.cart.find((i) => i.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter((i) => i.key !== key);
  }
  saveState();
  updateBadges();
  renderCartDrawer();
}

function toggleWishlist(productId) {
  const idx = state.wishlist.indexOf(productId);
  const p = MOMAID_PRODUCTS.find((i) => i.id === productId);
  if (idx >= 0) {
    state.wishlist.splice(idx, 1);
    if (p) showToast(`Đã bỏ ${p.name} khỏi danh sách yêu thích`);
  } else {
    state.wishlist.push(productId);
    if (p) showToast(`♥ Đã lưu ${p.name} vào danh sách yêu thích`);
  }
  saveState();
  updateBadges();
  updateCatalog(false);
  renderWishlistDrawer();
  if (els.productDialog.open && state.activeModalProduct?.id === productId) {
    renderProductModalBody();
  }
}

function updateBadges() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  els.cartCount.textContent = String(totalQty);
  els.wishlistCount.textContent = String(state.wishlist.length);
}

function getCartTotals() {
  let subtotal = 0;
  for (const item of state.cart) {
    const p = MOMAID_PRODUCTS.find((x) => x.id === item.id);
    if (p) subtotal += p.price * item.qty;
  }
  const promoDiscount =
    state.promoCode === 'MOMAID90S' ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - promoDiscount);
  const shippingFee =
    afterDiscount === 0 || afterDiscount >= FREESHIP_THRESHOLD ? 0 : 30000;

  return {
    subtotal,
    promoDiscount,
    shippingFee,
    grandTotal: afterDiscount + shippingFee
  };
}

function renderCartDrawer() {
  const totals = getCartTotals();

  if (totals.subtotal >= FREESHIP_THRESHOLD) {
    els.freeshipBar.innerHTML = `
      <span>✧ Đơn hàng của bạn đã đủ điều kiện <strong>miễn phí vận chuyển</strong></span>
      <div class="freeship-progress"><div class="freeship-fill" style="width:100%"></div></div>
    `;
  } else {
    const remaining = FREESHIP_THRESHOLD - totals.subtotal;
    const pct = Math.min(100, Math.round((totals.subtotal / FREESHIP_THRESHOLD) * 100));
    els.freeshipBar.innerHTML = `
      <span>Thêm <strong>${formatVND(remaining)}</strong> để được miễn phí vận chuyển toàn quốc</span>
      <div class="freeship-progress"><div class="freeship-fill" style="width:${pct}%"></div></div>
    `;
  }

  if (state.cart.length === 0) {
    els.cartDrawerBody.innerHTML = `
      <div class="drawer-empty">
        <strong>Giỏ hàng đang trống</strong>
        <p>Khám phá các thiết kế đồ bơi và lưu những phom dáng bạn yêu thích.</p>
      </div>
    `;
    els.cartDrawerFooter.innerHTML = `
      <button type="button" class="btn-noir full-width" id="cart-browse-btn">
        Khám phá bộ sưu tập
      </button>
    `;
    return;
  }

  els.cartDrawerBody.innerHTML = state.cart
    .map((item) => {
      const p = MOMAID_PRODUCTS.find((x) => x.id === item.id);
      if (!p) return '';
      const thumbSrc = getColorMedia(p, item.color).image;
      return `
        <div class="cart-item">
          <img src="${thumbSrc}" alt="${escapeHTML(p.name)}" class="cart-thumb" width="76" height="100" />
          <div class="cart-item-info">
            <div class="cart-item-top">
              <span class="cart-item-name">${escapeHTML(p.name)}</span>
              <button
                type="button"
                class="cart-remove-btn"
                data-cart-remove="${item.key}"
                aria-label="Xóa ${escapeHTML(p.name)}"
              >✕</button>
            </div>
            <span class="cart-item-meta">Size ${item.size} · ${escapeHTML(item.color)}</span>
            <div class="cart-item-bottom">
              <div class="qty-stepper">
                <button type="button" data-cart-qty="${item.key}" data-delta="-1" aria-label="Giảm số lượng">−</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-qty="${item.key}" data-delta="1" aria-label="Tăng số lượng">+</button>
              </div>
              <span>${formatVND(p.price * item.qty)}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  els.cartDrawerFooter.innerHTML = `
    <div class="promo-row">
      <input
        type="text"
        id="promo-input"
        class="promo-input"
        placeholder="Mã ưu đãi (MOMAID90S)"
        value="${state.promoCode || ''}"
        aria-label="Mã ưu đãi"
      />
      <button type="button" class="promo-apply-btn" id="apply-promo-btn">Áp dụng</button>
    </div>

    <div class="summary-lines">
      <div class="summary-line">
        <span>Tạm tính</span>
        <span>${formatVND(totals.subtotal)}</span>
      </div>
      ${
        totals.promoDiscount > 0
          ? `<div class="summary-line is-discount"><span>Ưu đãi MOMAID90S (-10%)</span><span>−${formatVND(totals.promoDiscount)}</span></div>`
          : ''
      }
      <div class="summary-line">
        <span>Vận chuyển</span>
        <span>${totals.shippingFee === 0 ? 'Miễn phí' : formatVND(totals.shippingFee)}</span>
      </div>
      <div class="summary-line is-total">
        <span>Tổng cộng</span>
        <span>${formatVND(totals.grandTotal)}</span>
      </div>
    </div>

    <a href="checkout.html" class="btn-noir full-width" id="go-to-checkout-link">
      Tiến hành đặt hàng →
    </a>
  `;
}

function renderWishlistDrawer() {
  if (state.wishlist.length === 0) {
    els.wishlistDrawerBody.innerHTML = `
      <div class="drawer-empty">
        <strong>Chưa có thiết kế nào được lưu</strong>
        <p>Nhấn biểu tượng trái tim (♡) trên những mẫu bạn yêu thích để dễ dàng so sánh lại sau.</p>
      </div>
    `;
    return;
  }

  els.wishlistDrawerBody.innerHTML = state.wishlist
    .map((id) => {
      const p = MOMAID_PRODUCTS.find((x) => x.id === id);
      if (!p) return '';
      return `
        <div class="cart-item">
          <img src="${p.image}" alt="${escapeHTML(p.name)}" class="cart-thumb" width="76" height="100" />
          <div class="cart-item-info">
            <div class="cart-item-top">
              <span class="cart-item-name">${escapeHTML(p.name)}</span>
              <button
                type="button"
                class="cart-remove-btn"
                data-toggle-wishlist="${p.id}"
                aria-label="Bỏ lưu ${escapeHTML(p.name)}"
              >✕</button>
            </div>
            <span class="cart-item-meta">${escapeHTML(p.fabricShort)} · ${formatVND(p.price)}</span>
            <div class="cart-item-bottom">
              <button type="button" class="promo-apply-btn" data-open-product="${p.id}">
                Chi tiết
              </button>
              <button
                type="button"
                class="promo-apply-btn"
                data-quick-add="${p.id}"
                data-size="${p.sizes.includes('S') ? 'S' : p.sizes[0]}"
              >
                + Giỏ hàng
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

// ============================================================================
// Filters & Event Wiring
// ============================================================================
function applyQuickFilter(spec) {
  const [type, value] = spec.split(':');
  state.search = '';
  state.category = 'all';
  state.mood = 'all';
  state.coverage = 'all';
  state.size = 'all';
  state.fabricId = 'all';
  els.searchInput.value = '';

  if (type && value && type in state) {
    state[type] = value;
  }
  updateCatalog(true);
  document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
}

function resetAllFilters() {
  state.search = '';
  state.category = 'all';
  state.mood = 'all';
  state.coverage = 'all';
  state.size = 'all';
  state.fabricId = 'all';
  state.sort = 'featured';
  els.searchInput.value = '';
  updateCatalog(true);
}

function wireEvents() {
  els.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    updateCatalog(false);
  });

  document.addEventListener('keydown', (e) => {
    if (
      e.key === '/' &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'TEXTAREA' &&
      !document.querySelector('dialog[open]')
    ) {
      e.preventDefault();
      els.searchInput.focus();
      els.searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  els.coverageSelect.addEventListener('change', (e) => {
    state.coverage = e.target.value;
    updateCatalog(true);
  });

  els.moodSelect.addEventListener('change', (e) => {
    state.mood = e.target.value;
    updateCatalog(true);
  });

  els.sizeSelect.addEventListener('change', (e) => {
    state.size = e.target.value;
    updateCatalog(true);
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    updateCatalog(true);
  });

  // Open dialogs
  const openSizeFinder = () => {
    computeRecommendedSize();
    els.sizeDialog.showModal();
  };
  document.getElementById('open-size-finder-nav').addEventListener('click', openSizeFinder);
  document.getElementById('open-size-finder-hero').addEventListener('click', openSizeFinder);
  document.getElementById('open-size-finder-inline').addEventListener('click', openSizeFinder);
  document.getElementById('footer-size-btn').addEventListener('click', openSizeFinder);

  const openCart = () => {
    renderCartDrawer();
    els.cartDialog.showModal();
  };
  document.getElementById('open-cart-btn').addEventListener('click', openCart);
  document.getElementById('footer-cart-btn').addEventListener('click', openCart);

  const openWishlist = () => {
    renderWishlistDrawer();
    els.wishlistDialog.showModal();
  };
  document.getElementById('open-wishlist-btn').addEventListener('click', openWishlist);
  document.getElementById('footer-wishlist-btn').addEventListener('click', openWishlist);

  // Mobile navigation drawer
  document.getElementById('open-mobile-nav-btn').addEventListener('click', () => {
    els.mobileNavDialog.showModal();
  });

  document.getElementById('mobile-size-btn').addEventListener('click', () => {
    els.mobileNavDialog.close();
    openSizeFinder();
  });

  els.mobileNavDialog.querySelectorAll('[data-close-mobile-nav]').forEach((link) => {
    link.addEventListener('click', () => {
      els.mobileNavDialog.close();
    });
  });

  // Size chart 3-vòng sliders
  els.bustRange.addEventListener('input', computeRecommendedSize);
  els.waistRange.addEventListener('input', computeRecommendedSize);
  els.hipRange.addEventListener('input', computeRecommendedSize);
  document.querySelectorAll('input[name="fit-pref"]').forEach((radio) => {
    radio.addEventListener('change', computeRecommendedSize);
  });

  els.applySizeFilterBtn.addEventListener('click', () => {
    const recSize = els.applySizeFilterBtn.dataset.recommendedSize || 'S';
    state.size = recSize;
    els.sizeDialog.close();
    updateCatalog(true);
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    showToast(`✧ Đã lọc các thiết kế còn Size ${recSize}`);
  });

  // Delegated click handlers
  document.addEventListener('click', (e) => {
    const closeModalBtn = e.target.closest('.modal-close-btn');
    if (closeModalBtn) {
      const parentDialog = closeModalBtn.closest('dialog');
      if (parentDialog?.open) {
        e.preventDefault();
        parentDialog.close();
      }
      return;
    }

    if (e.target.closest('#reset-filters-btn') || e.target.closest('#empty-reset-btn')) {
      resetAllFilters();
      return;
    }

    const materialBtn = e.target.closest('[data-select-material]');
    if (materialBtn) {
      state.activeMaterialId = materialBtn.dataset.selectMaterial;
      renderMaterials();
      return;
    }

    const filterBtn = e.target.closest('[data-filter-type]');
    if (filterBtn) {
      const { filterType, value } = filterBtn.dataset;
      state[filterType] = value;
      updateCatalog(true);
      return;
    }

    const quickFilterBtn = e.target.closest('[data-quick-filter]');
    if (quickFilterBtn) {
      if (quickFilterBtn.tagName === 'A') e.preventDefault();
      applyQuickFilter(quickFilterBtn.dataset.quickFilter);
      return;
    }

    const openProdBtn = e.target.closest('[data-open-product]');
    if (openProdBtn) {
      if (els.wishlistDialog.open) els.wishlistDialog.close();
      openProductModal(openProdBtn.dataset.openProduct);
      return;
    }

    const wishBtn = e.target.closest('[data-toggle-wishlist]');
    if (wishBtn) {
      toggleWishlist(wishBtn.dataset.toggleWishlist);
      return;
    }

    const cardColorBtn = e.target.closest('[data-card-color-product]');
    if (cardColorBtn) {
      const prodId = cardColorBtn.dataset.cardColorProduct;
      const colorName = cardColorBtn.dataset.cardColor;
      state.cardColorMap[prodId] = colorName;
      renderCatalogDOM();
      return;
    }

    const quickAddBtn = e.target.closest('[data-quick-add]');
    if (quickAddBtn) {
      const prodId = quickAddBtn.dataset.quickAdd;
      addToCart(prodId, quickAddBtn.dataset.size, state.cardColorMap[prodId]);
      return;
    }

    const photoBtn = e.target.closest('[data-modal-photo]');
    if (photoBtn) {
      state.activeModalPhoto = photoBtn.dataset.modalPhoto;
      renderProductModalBody();
      return;
    }

    const colorBtn = e.target.closest('[data-select-color]');
    if (colorBtn) {
      state.activeModalColor = colorBtn.dataset.selectColor;
      state.activeModalPhoto = 'model';
      if (state.activeModalProduct) {
        state.cardColorMap[state.activeModalProduct.id] = state.activeModalColor;
      }
      renderProductModalBody();
      renderCatalogDOM();
      return;
    }

    const sizeBtn = e.target.closest('[data-select-size]');
    if (sizeBtn) {
      state.activeModalSize = sizeBtn.dataset.selectSize;
      renderProductModalBody();
      return;
    }

    if (e.target.closest('#modal-open-size-btn')) {
      els.productDialog.close();
      openSizeFinder();
      return;
    }

    if (e.target.closest('#modal-add-to-cart') && state.activeModalProduct) {
      addToCart(
        state.activeModalProduct.id,
        state.activeModalSize,
        state.activeModalColor
      );
      els.productDialog.close();
      openCart();
      return;
    }

    const qtyBtn = e.target.closest('[data-cart-qty]');
    if (qtyBtn) {
      updateCartQty(qtyBtn.dataset.cartQty, Number(qtyBtn.dataset.delta));
      return;
    }

    const remBtn = e.target.closest('[data-cart-remove]');
    if (remBtn) {
      state.cart = state.cart.filter((i) => i.key !== remBtn.dataset.cartRemove);
      saveState();
      updateBadges();
      renderCartDrawer();
      return;
    }

    if (e.target.closest('#apply-promo-btn')) {
      const code = document.getElementById('promo-input')?.value.trim().toUpperCase();
      if (code === 'MOMAID90S') {
        state.promoCode = 'MOMAID90S';
        showToast('✧ Đã áp dụng ưu đãi MOMAID90S (-10%)');
      } else {
        state.promoCode = null;
        showToast('Nhập mã MOMAID90S để nhận ưu đãi 10% cho đơn đặt web.');
      }
      saveState();
      renderCartDrawer();
      return;
    }

    if (e.target.closest('#cart-browse-btn')) {
      els.cartDialog.close();
      return;
    }
  });

  // Reset dialog returnValue on close
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('close', () => {
      d.returnValue = '';
    });
  });
}

// ============================================================================
// Living Ocean Campaign Cinema Hero (3-Scene Reel + Water Parallax + Optional MP4)
// ============================================================================
function initHeroCinema() {
  const hero = document.getElementById('hero-section');
  const caustics = document.getElementById('hero-caustics');
  const glitterBox = document.getElementById('hero-glitter');
  const slides = [...document.querySelectorAll('.hero-slide')];
  const dots = [...document.querySelectorAll('[data-hero-goto]')];
  const toggleBtn = document.getElementById('hero-motion-toggle');
  const video = document.getElementById('hero-video');
  if (!hero || slides.length === 0 || !toggleBtn) return;

  // Populate 35mm photographic sun-path bokeh glints shimmering across the ocean waves
  if (glitterBox) {
    // Deterministic organic distribution: dense luminous sun-path (x: 34%..56%) + delicate scattered wave glints
    const glints = [
      // Upper sun-path cluster (brightest blown-out sunlight reflection)
      { x: 43, y: 4, w: 34, h: 18, blur: 2.2, peak: 0.95, dur: 4.8, delay: 0.2, bright: true },
      { x: 46, y: 8, w: 28, h: 16, blur: 1.6, peak: 0.98, dur: 4.1, delay: 1.1, bright: true },
      { x: 41, y: 11, w: 22, h: 13, blur: 1.4, peak: 0.9, dur: 5.2, delay: 0.6 },
      { x: 48, y: 13, w: 32, h: 17, blur: 2.0, peak: 1.0, dur: 4.5, delay: 1.8, bright: true },
      { x: 44, y: 16, w: 24, h: 14, blur: 1.2, peak: 0.94, dur: 3.9, delay: 2.4, bright: true },
      { x: 50, y: 18, w: 18, h: 11, blur: 1.0, peak: 0.88, dur: 4.9, delay: 0.9 },
      { x: 39, y: 19, w: 16, h: 10, blur: 1.1, peak: 0.82, dur: 5.4, delay: 1.5 },
      { x: 45, y: 22, w: 36, h: 20, blur: 2.4, peak: 0.96, dur: 4.6, delay: 0.3, bright: true },
      { x: 42, y: 25, w: 20, h: 12, blur: 1.0, peak: 0.92, dur: 4.0, delay: 2.1, bright: true },
      { x: 49, y: 27, w: 26, h: 15, blur: 1.5, peak: 0.95, dur: 4.7, delay: 1.3, bright: true },
      { x: 37, y: 29, w: 15, h: 9, blur: 1.0, peak: 0.8, dur: 5.1, delay: 2.8 },
      { x: 46, y: 31, w: 22, h: 13, blur: 1.2, peak: 0.94, dur: 3.8, delay: 0.7, bright: true },
      { x: 52, y: 33, w: 18, h: 11, blur: 1.1, peak: 0.86, dur: 4.4, delay: 1.9 },
      { x: 43, y: 36, w: 28, h: 16, blur: 1.7, peak: 0.96, dur: 5.0, delay: 0.5, bright: true },
      // Mid-water rippling bokeh cluster
      { x: 40, y: 41, w: 19, h: 11, blur: 1.0, peak: 0.9, dur: 4.3, delay: 1.6, bright: true },
      { x: 47, y: 44, w: 24, h: 13, blur: 1.3, peak: 0.94, dur: 4.9, delay: 2.5, bright: true },
      { x: 36, y: 47, w: 14, h: 9, blur: 0.9, peak: 0.78, dur: 5.3, delay: 0.8 },
      { x: 44, y: 51, w: 22, h: 12, blur: 1.2, peak: 0.92, dur: 4.1, delay: 1.2, bright: true },
      { x: 51, y: 54, w: 17, h: 10, blur: 1.0, peak: 0.86, dur: 4.6, delay: 2.9 },
      { x: 41, y: 58, w: 25, h: 14, blur: 1.4, peak: 0.95, dur: 4.8, delay: 0.4, bright: true },
      { x: 48, y: 63, w: 20, h: 11, blur: 1.1, peak: 0.9, dur: 3.9, delay: 1.7, bright: true },
      // Lower wave reflections (wider elliptical glints like real foreground water ripples)
      { x: 38, y: 68, w: 24, h: 12, blur: 1.2, peak: 0.9, dur: 4.5, delay: 2.2, bright: true },
      { x: 45, y: 73, w: 28, h: 13, blur: 1.3, peak: 0.95, dur: 5.1, delay: 0.9, bright: true },
      { x: 52, y: 77, w: 22, h: 11, blur: 1.1, peak: 0.88, dur: 4.2, delay: 1.4 },
      { x: 42, y: 82, w: 30, h: 13, blur: 1.4, peak: 0.96, dur: 4.7, delay: 2.6, bright: true },
      { x: 49, y: 87, w: 26, h: 12, blur: 1.2, peak: 0.92, dur: 4.0, delay: 0.6, bright: true },
      { x: 39, y: 91, w: 22, h: 10, blur: 1.1, peak: 0.84, dur: 5.2, delay: 1.9 },
      // Delicate scattered sunlit wave glints across left & right water
      { x: 16, y: 15, w: 16, h: 9, blur: 1.0, peak: 0.74, dur: 5.4, delay: 1.1 },
      { x: 25, y: 22, w: 20, h: 11, blur: 1.2, peak: 0.82, dur: 4.6, delay: 2.3, bright: true },
      { x: 31, y: 12, w: 18, h: 10, blur: 1.1, peak: 0.84, dur: 4.9, delay: 0.5 },
      { x: 22, y: 36, w: 14, h: 8, blur: 0.9, peak: 0.68, dur: 5.0, delay: 1.8 },
      { x: 32, y: 38, w: 16, h: 9, blur: 1.0, peak: 0.78, dur: 4.3, delay: 2.7 },
      { x: 76, y: 16, w: 20, h: 11, blur: 1.2, peak: 0.84, dur: 4.7, delay: 0.8, bright: true },
      { x: 84, y: 25, w: 16, h: 9, blur: 1.0, peak: 0.78, dur: 5.2, delay: 1.9 },
      { x: 91, y: 18, w: 22, h: 12, blur: 1.3, peak: 0.86, dur: 4.4, delay: 2.5, bright: true },
      { x: 81, y: 46, w: 18, h: 10, blur: 1.1, peak: 0.8, dur: 4.8, delay: 1.2 },
      { x: 89, y: 58, w: 24, h: 12, blur: 1.2, peak: 0.88, dur: 4.1, delay: 0.4, bright: true },
      { x: 78, y: 74, w: 20, h: 10, blur: 1.0, peak: 0.82, dur: 5.0, delay: 2.1 },
      { x: 86, y: 84, w: 26, h: 12, blur: 1.3, peak: 0.86, dur: 4.5, delay: 1.5, bright: true },
      { x: 64, y: 88, w: 22, h: 10, blur: 1.1, peak: 0.84, dur: 4.9, delay: 0.7 }
    ];

    glitterBox.innerHTML =
      '<div class="sun-path-glow"></div>' +
      glints
        .map(
          (g, idx) =>
            `<span class="water-glint ${g.bright ? 'is-bright' : ''}" style="--x:${g.x}%;--y:${g.y}%;--w:${g.w}px;--h:${g.h}px;--blur:${g.blur}px;--peak:${g.peak};--dur:${g.dur}s;--delay:${g.delay}s;--drift:${idx % 2 === 0 ? '4px' : '-4px'}"></span>`
        )
        .join('');
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeIndex = 0;
  let isPaused = prefersReduced;
  let videoMode = false;
  let reelTimer = null;

  const updateToggleUI = () => {
    toggleBtn.textContent = isPaused ? '▶' : '❚❚';
    const label = isPaused ? 'Phát chuyển cảnh Hero' : 'Tạm dừng chuyển cảnh Hero';
    toggleBtn.setAttribute('aria-label', label);
    toggleBtn.setAttribute('title', label);
    hero.classList.toggle('is-paused', isPaused);
  };

  const showSlide = (idx) => {
    const nextIndex = (idx + slides.length) % slides.length;
    if (nextIndex === activeIndex && slides[activeIndex]?.classList.contains('is-active')) {
      return;
    }
    const prevSlide = slides[activeIndex];
    activeIndex = nextIndex;
    hero.dataset.activeSlide = String(activeIndex);

    slides.forEach((img, i) => {
      img.classList.remove('is-leaving');
      if (i === activeIndex) {
        img.classList.add('is-active');
      } else {
        img.classList.remove('is-active');
      }
    });

    if (prevSlide && prevSlide !== slides[activeIndex]) {
      prevSlide.classList.add('is-leaving');
      window.setTimeout(() => {
        prevSlide.classList.remove('is-leaving');
      }, 1750);
    }

    dots.forEach((dot, i) => {
      const active = i === activeIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  };

  const restartTimer = () => {
    clearInterval(reelTimer);
    if (!isPaused && !videoMode) {
      reelTimer = setInterval(() => showSlide(activeIndex + 1), 6500);
    }
  };

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      showSlide(Number(dot.dataset.heroGoto));
      restartTimer();
    });
  });

  toggleBtn.addEventListener('click', () => {
    isPaused = !isPaused;
    if (videoMode && video) {
      if (isPaused) video.pause();
      else video.play().catch(() => {});
    }
    updateToggleUI();
    restartTimer();
  });

  // Subtle GPU-composited cursor ocean light drift on desktop
  if (!prefersReduced && window.matchMedia('(pointer: fine)').matches && caustics) {
    hero.addEventListener('pointermove', (e) => {
      if (isPaused) return;
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      caustics.style.setProperty('--px', `${(nx * -18).toFixed(1)}px`);
      caustics.style.setProperty('--py', `${(ny * -12).toFixed(1)}px`);
    });
  }

  // Optional local MP4 hero video auto-activation when assets/video/hero.mp4 exists
  if (video) {
    video.addEventListener(
      'canplay',
      () => {
        videoMode = true;
        video.hidden = false;
        clearInterval(reelTimer);
        requestAnimationFrame(() => video.classList.add('is-ready'));
        if (!isPaused) {
          video.play().catch(() => {
            isPaused = true;
            updateToggleUI();
          });
        }
      },
      { once: true }
    );
    video.addEventListener('error', () => {
      video.hidden = true;
    });
  }

  updateToggleUI();
  restartTimer();
}

// ============================================================================
// Init
// ============================================================================
installLightDismissFallback();
initHeroCinema();
renderMaterials();
renderMoods();
renderCatalogDOM();
updateBadges();
computeRecommendedSize();
wireEvents();

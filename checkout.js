import { MOMAID_PRODUCTS } from './data.js';

const STORAGE_KEYS = {
  cart: 'momaid_atelier_cart_v2',
  promo: 'momaid_atelier_promo_v2'
};

const FREESHIP_THRESHOLD = 999000;

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const state = {
  cart: loadJSON(STORAGE_KEYS.cart, []),
  promoCode: loadJSON(STORAGE_KEYS.promo, null),
  shippingMethod: 'standard'
};

function saveCheckoutStorage() {
  try {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(state.cart));
    localStorage.setItem(STORAGE_KEYS.promo, JSON.stringify(state.promoCode));
  } catch {
    // Ignore storage errors
  }
}

const formatVND = (amount) =>
  new Intl.NumberFormat('vi-VN').format(Math.round(amount)) + '₫';

function escapeHTML(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const els = {
  emptyView: document.getElementById('checkout-empty'),
  workspace: document.getElementById('checkout-workspace'),
  successView: document.getElementById('checkout-success'),
  stepCheckoutLabel: document.getElementById('step-checkout-label'),
  stepCompleteLabel: document.getElementById('step-complete-label'),
  form: document.getElementById('checkout-form'),
  summaryItemCount: document.getElementById('summary-item-count'),
  freeshipBar: document.getElementById('checkout-freeship-bar'),
  itemsList: document.getElementById('summary-items-list'),
  promoInput: document.getElementById('checkout-promo-input'),
  applyPromoBtn: document.getElementById('checkout-apply-promo'),
  totalsBox: document.getElementById('summary-totals'),
  standardShipLabel: document.getElementById('standard-ship-label'),
  placeOrderBtn: document.getElementById('place-order-btn'),
  successDetails: document.getElementById('success-details'),
  toastRegion: document.getElementById('toast-region')
};

let toastTimer = null;
function showToast(message) {
  els.toastRegion.innerHTML = `<div class="toast-item">${escapeHTML(message)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toastRegion.innerHTML = '';
  }, 2600);
}

// ============================================================================
// Totals Calculation
// ============================================================================
function getTotals() {
  let subtotal = 0;
  let totalQty = 0;
  for (const item of state.cart) {
    const p = MOMAID_PRODUCTS.find((x) => x.id === item.id);
    if (p) {
      subtotal += p.price * item.qty;
      totalQty += item.qty;
    }
  }

  const promoDiscount =
    state.promoCode === 'MOMAID90S' ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - promoDiscount);

  let shippingFee = 0;
  if (afterDiscount > 0) {
    if (state.shippingMethod === 'express') {
      shippingFee = 45000;
    } else {
      shippingFee = afterDiscount >= FREESHIP_THRESHOLD ? 0 : 30000;
    }
  }

  return {
    totalQty,
    subtotal,
    promoDiscount,
    afterDiscount,
    shippingFee,
    grandTotal: afterDiscount + shippingFee
  };
}

// ============================================================================
// Render Checkout Summary
// ============================================================================
function renderCheckout() {
  if (state.cart.length === 0) {
    els.emptyView.hidden = false;
    els.workspace.hidden = true;
    els.successView.hidden = true;
    return;
  }

  els.emptyView.hidden = true;
  els.workspace.hidden = false;
  els.successView.hidden = true;

  const totals = getTotals();
  els.summaryItemCount.textContent = String(totals.totalQty);
  els.promoInput.value = state.promoCode || '';

  // Update standard shipping price display
  els.standardShipLabel.textContent =
    totals.afterDiscount >= FREESHIP_THRESHOLD ? 'Miễn phí' : '30.000₫';

  // Freeship progress
  if (totals.afterDiscount >= FREESHIP_THRESHOLD) {
    els.freeshipBar.innerHTML = `
      <span>✧ Đơn hàng đủ điều kiện <strong>miễn phí vận chuyển tiêu chuẩn</strong></span>
      <div class="freeship-progress"><div class="freeship-fill" style="width:100%"></div></div>
    `;
  } else {
    const remaining = FREESHIP_THRESHOLD - totals.afterDiscount;
    const pct = Math.min(100, Math.round((totals.afterDiscount / FREESHIP_THRESHOLD) * 100));
    els.freeshipBar.innerHTML = `
      <span>Thêm <strong>${formatVND(remaining)}</strong> để được miễn phí vận chuyển</span>
      <div class="freeship-progress"><div class="freeship-fill" style="width:${pct}%"></div></div>
    `;
  }

  // Items
  els.itemsList.innerHTML = state.cart
    .map((item) => {
      const p = MOMAID_PRODUCTS.find((x) => x.id === item.id);
      if (!p) return '';
      const colorObj = p.colors.find((c) => c.name === item.color) || p.colors[0];
      const thumbSrc = colorObj?.image || p.image;
      return `
        <div class="cart-item">
          <img src="${thumbSrc}" alt="${escapeHTML(p.name)}" class="cart-thumb" width="76" height="100" />
          <div class="cart-item-info">
            <div class="cart-item-top">
              <span class="cart-item-name">${escapeHTML(p.name)}</span>
              <button
                type="button"
                class="cart-remove-btn"
                data-co-remove="${item.key}"
                aria-label="Xóa ${escapeHTML(p.name)}"
              >✕</button>
            </div>
            <span class="cart-item-meta">Size ${item.size} · ${escapeHTML(item.color)}</span>
            <div class="cart-item-bottom">
              <div class="qty-stepper">
                <button type="button" data-co-qty="${item.key}" data-delta="-1" aria-label="Giảm số lượng">−</button>
                <span>${item.qty}</span>
                <button type="button" data-co-qty="${item.key}" data-delta="1" aria-label="Tăng số lượng">+</button>
              </div>
              <span>${formatVND(p.price * item.qty)}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  // Totals
  els.totalsBox.innerHTML = `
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
      <span>Vận chuyển (${state.shippingMethod === 'express' ? 'Hỏa tốc TP.HCM' : 'Tiêu chuẩn'})</span>
      <span>${totals.shippingFee === 0 ? 'Miễn phí' : formatVND(totals.shippingFee)}</span>
    </div>
    <div class="summary-line is-total">
      <span>Tổng thanh toán</span>
      <span>${formatVND(totals.grandTotal)}</span>
    </div>
  `;

  els.placeOrderBtn.textContent = `Hoàn tất đặt hàng · ${formatVND(totals.grandTotal)}`;
}

// ============================================================================
// Modern Web Guidance: Consistent ARIA & :user-invalid Sync
// ============================================================================
function initAccessibleValidation(form) {
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const touched = new WeakSet();

  const syncField = (el, markTouched = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    if (markTouched) touched.add(el);
    const invalid = supportsUserInvalid
      ? el.matches(':user-invalid')
      : touched.has(el) && !el.validity.valid;

    if (!supportsUserInvalid) {
      el.classList.toggle('user-invalid-fallback', invalid);
    }
    el.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    linkError(el, invalid);
  };

  form.querySelectorAll('input, select, textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
  });

  form.addEventListener('blur', (e) => syncField(e.target, true), true);
  form.addEventListener('input', (e) => {
    if (e.target.hasAttribute('aria-invalid')) syncField(e.target);
  });
  form.addEventListener(
    'invalid',
    (e) => {
      syncField(e.target, true);
    },
    true
  );

  return {
    validateAll() {
      const controls = [...form.querySelectorAll('input, select, textarea')];
      let firstInvalid = null;
      for (const el of controls) {
        touched.add(el);
        const valid = el.validity.valid;
        if (!supportsUserInvalid) {
          el.classList.toggle('user-invalid-fallback', !valid);
        }
        el.setAttribute('aria-invalid', valid ? 'false' : 'true');
        linkError(el, !valid);
        if (!valid && !firstInvalid) firstInvalid = el;
      }
      if (firstInvalid) {
        firstInvalid.reportValidity?.();
        firstInvalid.focus();
        return false;
      }
      return true;
    }
  };
}

// ============================================================================
// Wire Checkout Events
// ============================================================================
const validator = initAccessibleValidation(els.form);

document.addEventListener('click', (e) => {
  const qtyBtn = e.target.closest('[data-co-qty]');
  if (qtyBtn) {
    const key = qtyBtn.dataset.coQty;
    const delta = Number(qtyBtn.dataset.delta);
    const item = state.cart.find((i) => i.key === key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart = state.cart.filter((i) => i.key !== key);
    }
    saveCheckoutStorage();
    renderCheckout();
    return;
  }

  const remBtn = e.target.closest('[data-co-remove]');
  if (remBtn) {
    state.cart = state.cart.filter((i) => i.key !== remBtn.dataset.coRemove);
    saveCheckoutStorage();
    renderCheckout();
  }
});

document.querySelectorAll('input[name="shipping"]').forEach((radio) => {
  radio.addEventListener('change', (e) => {
    state.shippingMethod = e.target.value;
    renderCheckout();
  });
});

els.applyPromoBtn.addEventListener('click', () => {
  const code = els.promoInput.value.trim().toUpperCase();
  if (code === 'MOMAID90S') {
    state.promoCode = 'MOMAID90S';
    showToast('✧ Đã áp dụng ưu đãi MOMAID90S (-10%)');
  } else if (!code) {
    state.promoCode = null;
    showToast('Đã gỡ mã ưu đãi.');
  } else {
    state.promoCode = null;
    showToast('Nhập mã MOMAID90S để nhận ưu đãi 10%.');
  }
  saveCheckoutStorage();
  renderCheckout();
});

els.form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validator.validateAll()) return;

  const totals = getTotals();
  const orderCode = 'MM-' + String(Math.floor(100000 + Math.random() * 900000));
  const customerName = document.getElementById('co-name').value.trim();
  const phone = document.getElementById('co-phone').value.trim();
  const email = document.getElementById('co-email').value.trim();
  const address = document.getElementById('co-address').value.trim();
  const city = document.getElementById('co-city').value.trim();
  const note = document.getElementById('co-note').value.trim();
  const payment =
    document.querySelector('input[name="payment"]:checked')?.value ||
    'Chuyển khoản VietQR';
  const shipLabel =
    state.shippingMethod === 'express'
      ? 'Giao nhanh nội thành TP.HCM'
      : 'Giao tiêu chuẩn toàn quốc';

  const orderItems = state.cart.map((item) => {
    const p = MOMAID_PRODUCTS.find((x) => x.id === item.id);
    return {
      name: p ? p.name : item.id,
      size: item.size,
      color: item.color,
      qty: item.qty,
      lineTotal: p ? p.price * item.qty : 0
    };
  });

  // Clear cart & promo after order confirmation
  state.cart = [];
  state.promoCode = null;
  saveCheckoutStorage();

  // Update progress breadcrumb
  els.stepCheckoutLabel.classList.remove('is-current');
  els.stepCheckoutLabel.classList.add('is-done');
  els.stepCompleteLabel.classList.add('is-current');

  // Render confirmation view
  els.successDetails.innerHTML = `
    <div class="success-panel">
      <span class="modal-eyebrow">THÔNG TIN ĐƠN HÀNG</span>
      <h3>Mã đơn: ${orderCode}</h3>
      <dl class="confirm-dl">
        <div><dt>Người nhận</dt><dd>${escapeHTML(customerName)}</dd></div>
        <div><dt>Điện thoại</dt><dd>${escapeHTML(phone)}</dd></div>
        ${email ? `<div><dt>Email</dt><dd>${escapeHTML(email)}</dd></div>` : ''}
        <div><dt>Giao tới</dt><dd>${escapeHTML(address)}, ${escapeHTML(city)}</dd></div>
        <div><dt>Vận chuyển</dt><dd>${escapeHTML(shipLabel)}</dd></div>
        <div><dt>Thanh toán</dt><dd>${escapeHTML(payment)}</dd></div>
        ${note ? `<div><dt>Ghi chú</dt><dd>${escapeHTML(note)}</dd></div>` : ''}
      </dl>
      ${
        payment.includes('VietQR')
          ? `
        <div class="vietqr-note">
          <strong>Thông tin chuyển khoản ưu tiên</strong>
          <span>MB Bank · STK: 0899 949 494 · Chủ TK: MƠMAID SWIMWEAR</span>
          <span>Nội dung CK: <code>${orderCode} ${escapeHTML(phone)}</code></span>
        </div>
      `
          : ''
      }
    </div>

    <div class="success-panel">
      <span class="modal-eyebrow">CHI TIẾT SẢN PHẨM</span>
      <ul class="confirm-items">
        ${orderItems
          .map(
            (i) => `
          <li>
            <span>${i.qty} × <strong>${escapeHTML(i.name)}</strong> (Size ${i.size} · ${escapeHTML(i.color)})</span>
            <span>${formatVND(i.lineTotal)}</span>
          </li>
        `
          )
          .join('')}
      </ul>
      <div class="summary-lines" style="margin-top:16px;">
        <div class="summary-line"><span>Tạm tính</span><span>${formatVND(totals.subtotal)}</span></div>
        ${
          totals.promoDiscount > 0
            ? `<div class="summary-line is-discount"><span>Ưu đãi MOMAID90S (-10%)</span><span>−${formatVND(totals.promoDiscount)}</span></div>`
            : ''
        }
        <div class="summary-line"><span>Vận chuyển</span><span>${totals.shippingFee === 0 ? 'Miễn phí' : formatVND(totals.shippingFee)}</span></div>
        <div class="summary-line is-total"><span>Tổng thanh toán</span><span>${formatVND(totals.grandTotal)}</span></div>
      </div>
    </div>
  `;

  els.workspace.hidden = true;
  els.emptyView.hidden = true;
  els.successView.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  showToast(`✧ Đặt hàng thành công — Mã đơn ${orderCode}`);
});

renderCheckout();

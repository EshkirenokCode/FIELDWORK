/* FIELDWORK. Shopify is the source of truth for prices, inventory and cart lines. */
(() => {
  'use strict';
  const root = () => window.FW?.root || '/';
  const money = value => new Intl.NumberFormat(document.documentElement.lang || 'en', {style:'currency', currency:window.FW?.currency || 'USD'}).format(value / 100);
  let cartBusy = false;
  let lastOpener;
  const status = message => {const el = document.getElementById('StoreStatus'); if (el) el.textContent = message;};
  const drawer = () => document.getElementById('CartDrawer');
  function openDialog(dialog, opener) {
    if (!dialog || dialog.open) return;
    lastOpener = opener || document.activeElement;
    dialog.showModal();
    dialog.querySelector('[data-close-dialog]')?.focus();
  }
  function closeDialog(dialog) { dialog.close(); if (lastOpener?.isConnected) lastOpener.focus(); }
  function replaceCartSections(sections) {
    if (!sections) return false;
    let replaced = false;
    for (const name of ['cart-drawer', 'main-cart']) {
      const existing = document.querySelector(`[data-cart-fragment="${name}"]`);
      const sectionId = existing?.dataset.sectionId || name;
      if (!sections[sectionId]) continue;
      const parsed = new DOMParser().parseFromString(sections[sectionId], 'text/html');
      const incoming = parsed.querySelector(`[data-cart-fragment="${name}"]`);
      const current = document.querySelector(`[data-cart-fragment="${name}"]`);
      if (incoming && current) {current.replaceChildren(...incoming.childNodes); replaced = true;}
    }
    return replaced;
  }
  async function refreshCart() {
    const sectionIds = [...document.querySelectorAll('[data-cart-fragment]')].map(el => el.dataset.sectionId).filter(Boolean);
    const sectionsURL = new URL(`${root()}cart`, location.origin);
    sectionsURL.searchParams.set('sections', sectionIds.join(','));
    const [cartResponse, sectionsResponse] = await Promise.all([
      fetch(`${root()}cart.js`, {headers:{Accept:'application/json'}, cache:'no-store'}),
      fetch(sectionsURL, {cache:'no-store'})
    ]);
    if (!cartResponse.ok || !sectionsResponse.ok) throw new Error('Unable to refresh your bag. Open the full bag page to check your selection.');
    const cart = await cartResponse.json();
    const sections = await sectionsResponse.json();
    if (!replaceCartSections(sections)) throw new Error('Your bag changed, but the preview could not refresh. Open the full bag page.');
    document.querySelectorAll('[data-cart-count]').forEach(el => {el.textContent = cart.item_count;});
    return cart;
  }
  async function requestCart(path, body) {
    const response = await fetch(root() + path, {method:'POST', headers:{'Content-Type':'application/json',Accept:'application/json'}, body:JSON.stringify(body)});
    let data;
    try {data = await response.json();} catch {throw new Error('The store returned an unreadable response. Check your bag before trying again.');}
    if (!response.ok) throw new Error(data.description || data.message || 'This item could not be added. Check the selected option.');
    return data;
  }
  function lockCart(locked) {
    cartBusy = locked;
    document.querySelectorAll('[data-cart-fragment] input, [data-cart-fragment] button').forEach(el => {el.disabled = locked;});
    document.querySelectorAll('[data-cart-fragment]').forEach(el => el.setAttribute('aria-busy',String(locked)));
  }
  async function changeLine(key, quantity, source) {
    if (cartBusy || !Number.isInteger(quantity) || quantity < 0 || quantity > 99) return;
    const active = document.activeElement;
    const activeId = active?.id;
    const target = source.closest('dialog, .cart-page');
    const error = target?.querySelector('[data-cart-error]');
    if (error) error.textContent = '';
    lockCart(true);
    try {
      await requestCart('cart/change.js', {id:key, quantity});
      await refreshCart();
      status('Bag updated.');
      if (quantity === 0) target?.querySelector('h1, h2')?.setAttribute('tabindex','-1');
      const focusTarget = quantity ? document.getElementById(activeId) : target?.querySelector('h1, h2');
      focusTarget?.focus();
    } catch (e) {
      if (error) error.textContent = e.message || 'Connection lost. Check your bag before trying again.';
      try {await refreshCart();} catch {}
    } finally {lockCart(false);}
  }
  function initProduct(el) {
    if (el.dataset.initialized) return;
    el.dataset.initialized = 'true';
    const variants = JSON.parse(el.querySelector('[data-variants]').textContent);
    const select = el.querySelector('[data-variant-select]');
    const form = el.querySelector('form');
    const add = el.querySelector('[data-add]');
    const sticky = el.querySelector('[data-sticky-add]');
    const initials = el.querySelector('[data-initials]');
    let busy = false;
    let variant = variants.find(v => String(v.id) === select.value);
    function setImage(src, alt) {
      const img = el.querySelector('.main-product-image');
      if (!img || !src) return;
      img.removeAttribute('srcset'); img.src = src; img.alt = alt || el.querySelector('h1').textContent;
      const zoomImage = el.querySelector('[data-image-dialog] img');
      zoomImage.src = src; zoomImage.alt = img.alt;
      el.querySelectorAll('[data-gallery-image]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.galleryImage === src)));
    }
    function syncVariant() {
      variant = variants.find(v => String(v.id) === select.value);
      const available = !!variant?.available;
      [add,sticky].forEach(button => {if (button) {button.disabled = busy || !available; button.textContent = busy ? 'Adding…' : available ? 'Add to bag' : 'Sold out';}});
      if (!variant) return;
      el.querySelector('[data-product-price]').textContent = money(variant.price);
      el.querySelector('[data-mobile-price]').textContent = money(variant.price);
      el.querySelector('[data-availability]').textContent = available ? 'Available in this demo' : 'Sold out';
      if (variant.featured_image?.src) setImage(variant.featured_image.src, variant.featured_image.alt || variant.title);
      const url = new URL(location.href);url.searchParams.set('variant',variant.id);history.replaceState({},'',url);
    }
    select.addEventListener('change', syncVariant);
    initials?.addEventListener('input', () => {
      const valid = /^[A-Za-z]{0,3}$/.test(initials.value);
      initials.setCustomValidity(valid ? '' : 'Use up to three letters, A–Z.');
      el.querySelector('[data-initials-preview]').textContent = valid && initials.value ? initials.value.toUpperCase() : 'ABC';
    });
    form.addEventListener('submit', async event => {
      if (!window.fetch || !drawer()?.showModal) return;
      event.preventDefault();
      if (busy || cartBusy || !variant?.available || !form.reportValidity()) return;
      const error = el.querySelector('[data-form-error]');error.textContent = '';
      const quantity = Number(new FormData(form).get('quantity') || 1);
      const properties = {};
      if (initials?.value) properties.Initials = initials.value.toUpperCase();
      const focus = document.activeElement;
      busy = true;cartBusy = true;syncVariant();
      let added = false;
      try {
        await requestCart('cart/add.js', {items:[{id:variant.id,quantity,properties}]});
        added = true;
        await refreshCart();
        openDialog(drawer(), focus);
        status(`${quantity} ${el.querySelector('h1').textContent} added to your bag.`);
      } catch (e) {
        error.textContent = added ? 'Item added, but the bag preview could not refresh. Open the full bag to check it.' : `${e.message || 'Connection lost.'} Check your bag before trying again.`;
        try {await refreshCart();} catch {}
      } finally {busy = false;cartBusy = false;syncVariant();}
    });
    el.querySelectorAll('[data-gallery-image]').forEach(button => button.addEventListener('click', () => setImage(button.dataset.galleryImage, button.dataset.imageAlt)));
    el.querySelector('[data-zoom]')?.addEventListener('click', event => openDialog(el.querySelector('[data-image-dialog]'),event.currentTarget));
  }
  document.addEventListener('click', async event => {
    const open = event.target.closest('[data-open-cart]');
    if (open && drawer()?.showModal) {event.preventDefault();drawer().querySelector('[data-cart-error]').textContent = '';openDialog(drawer(),open);try {await refreshCart();} catch (e) {drawer().querySelector('[data-cart-error]').textContent = e.message;}return;}
    const close = event.target.closest('[data-close-dialog]');
    if (close) {closeDialog(close.closest('dialog'));return;}
    const remove = event.target.closest('[data-remove-key]');
    if (remove && window.fetch) {event.preventDefault();await changeLine(remove.dataset.removeKey,0,remove);}
  });
  document.addEventListener('change', event => {
    const input = event.target.closest('input[data-line-key]');
    if (input && input.reportValidity()) changeLine(input.dataset.lineKey,Number(input.value),input);
  });
  document.addEventListener('submit', event => {if (cartBusy && event.target.matches('.cart-form')) event.preventDefault();});
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('cancel', event => {event.preventDefault();closeDialog(dialog);});
    dialog.addEventListener('click', event => {if (event.target === dialog) {const r=dialog.getBoundingClientRect();if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) closeDialog(dialog);}});
  });
  document.querySelectorAll('[data-product-root]').forEach(initProduct);
  document.addEventListener('shopify:section:load',event => event.target.querySelectorAll('[data-product-root]').forEach(initProduct));
})();

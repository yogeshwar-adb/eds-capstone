const WISHLIST_KEY = 'eds-capstone-wishlist';
const CHANGE_EVENT = 'wishlist:change';

export function getWishlist() {
  try {
    const items = JSON.parse(localStorage.getItem(WISHLIST_KEY));
    return Array.isArray(items) ? items.filter((item) => item && item.id) : [];
  } catch (e) {
    return [];
  }
}

function saveWishlist(items) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: items }));
}

export function isInWishlist(id) {
  return getWishlist().some((item) => item.id === id);
}

export function removeFromWishlist(id) {
  saveWishlist(getWishlist().filter((item) => item.id !== id));
}

export function toggleWishlist(product) {
  if (isInWishlist(product.id)) {
    removeFromWishlist(product.id);
    return false;
  }
  const {
    id, title, price, url, image,
  } = product;
  saveWishlist([...getWishlist(), {
    id, title, price, url, image,
  }]);
  return true;
}

export function onWishlistChange(callback) {
  window.addEventListener(CHANGE_EVENT, () => callback(getWishlist()));
  window.addEventListener('storage', (event) => {
    if (event.key === WISHLIST_KEY || event.key === null) callback(getWishlist());
  });
}

export function heartIcon() {
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.6 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.6 0 5.7 3.5 4.5 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/>';
  return icon;
}

export function decorateWishlistNavigation(tools, before) {
  const link = document.createElement('a');
  link.className = 'nav-wishlist-button';
  link.href = '/wishlist';
  const count = document.createElement('span');
  count.className = 'wishlist-count';
  count.setAttribute('aria-hidden', 'true');
  link.append(heartIcon(), count);
  const render = (items) => {
    count.textContent = items.length;
    link.setAttribute('aria-label', `View wishlist (${items.length} items)`);
  };
  render(getWishlist());
  onWishlistChange(render);
  if (before) before.before(link);
  else tools.append(link);
  return link;
}

export function decorateWishlistToggle(product, container) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'wishlist-toggle';
  const label = document.createElement('span');
  toggle.append(heartIcon(), label);
  const render = () => {
    const saved = isInWishlist(product.id);
    toggle.setAttribute('aria-pressed', String(saved));
    label.textContent = saved ? 'Saved to Wishlist' : 'Add to Wishlist';
  };
  toggle.addEventListener('click', () => {
    if (!product.id) return;
    toggleWishlist(product);
  });
  render();
  onWishlistChange(render);
  container.append(toggle);
  return toggle;
}

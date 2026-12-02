import { decorateProductCart } from '../../scripts/cart.js';
import { decorateWishlistToggle } from '../../scripts/wishlist.js';

const MAX_QUANTITY = 99;

function readRows(block) {
  const fields = {};
  [...block.children].forEach((row) => {
    const key = row.children[0]?.textContent.trim().toLowerCase();
    const cell = row.children[1];
    if (key && cell) fields[key] = cell;
  });
  return fields;
}

function createQuantityControl() {
  const wrapper = document.createElement('div');
  wrapper.className = 'product-details-quantity';

  const label = document.createElement('span');
  label.className = 'product-details-quantity-label';
  label.textContent = 'Quantity';

  const decrease = document.createElement('button');
  decrease.type = 'button';
  decrease.className = 'product-details-decrease';
  decrease.textContent = '−';
  decrease.setAttribute('aria-label', 'Decrease quantity');

  const input = document.createElement('input');
  input.type = 'number';
  input.className = 'product-details-count';
  input.min = '1';
  input.max = String(MAX_QUANTITY);
  input.value = '1';
  input.inputMode = 'numeric';
  input.setAttribute('aria-label', 'Quantity');

  const increase = document.createElement('button');
  increase.type = 'button';
  increase.className = 'product-details-increase';
  increase.textContent = '+';
  increase.setAttribute('aria-label', 'Increase quantity');

  const clamp = (value) => Math.min(MAX_QUANTITY, Math.max(1, value));
  const current = () => {
    const value = Number.parseInt(input.value, 10);
    return Number.isSafeInteger(value) ? clamp(value) : 1;
  };

  decrease.addEventListener('click', () => { input.value = clamp(current() - 1); });
  increase.addEventListener('click', () => { input.value = clamp(current() + 1); });
  input.addEventListener('change', () => { input.value = current(); });

  wrapper.append(label, decrease, input, increase);
  return { wrapper, quantity: current };
}

function backHref(category) {
  const slug = category.trim().toLowerCase().replace(/\s+/g, '-');
  return slug ? `/${slug}` : '/all-lights';
}

export default function decorate(block) {
  const fields = readRows(block);
  const text = (key) => fields[key]?.textContent.trim() || '';
  const category = text('category');
  const product = {
    id: text('sku'),
    title: text('product name') || 'Product details',
    category,
    description: text('description'),
    price: text('price'),
  };

  const layout = document.createElement('div');
  layout.className = 'product-details-layout';

  const back = document.createElement('a');
  back.className = 'product-details-back';
  back.href = backHref(category);
  back.textContent = '← Back';

  const media = document.createElement('div');
  media.className = 'product-details-media';
  const picture = fields.image?.querySelector('picture, img');
  if (picture) media.append(picture);

  const info = document.createElement('div');
  info.className = 'product-details-info';

  const title = document.createElement('h1');
  title.textContent = product.title;
  info.append(title);

  [
    ['product-details-category', category],
    ['product-details-description', product.description],
    ['product-details-price', product.price],
  ].forEach(([className, value]) => {
    if (value) {
      const paragraph = document.createElement('p');
      paragraph.className = className;
      paragraph.textContent = value;
      info.append(paragraph);
    }
  });

  const { wrapper: quantityControl, quantity } = createQuantityControl();
  info.append(quantityControl);
  decorateProductCart(product, info, quantity);
  const img = media.querySelector('img');
  decorateWishlistToggle({
    ...product,
    url: window.location.pathname,
    image: img ? new URL(img.getAttribute('src'), window.location.href).pathname : '',
  }, info.querySelector('.product-details-actions') || info);

  const specs = document.createElement('dl');
  specs.className = 'product-details-specs';
  const skipped = new Set(['product name', 'category', 'description', 'price', 'image']);
  Object.entries(fields).forEach(([key, cell]) => {
    if (skipped.has(key) || !cell.textContent.trim()) return;
    const term = document.createElement('dt');
    term.textContent = key.replace(/^\w/, (letter) => letter.toUpperCase());
    const value = document.createElement('dd');
    value.textContent = cell.textContent.trim();
    specs.append(term, value);
  });
  if (specs.children.length) info.append(specs);

  layout.append(media, info);
  block.replaceChildren(back, layout);
}

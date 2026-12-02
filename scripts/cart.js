import { saveOrder, getProfile, isProfileComplete } from './account.js';

const CART_KEY = 'eds-capstone-cart';
let cartController;
const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});

function totalInPaise(items) {
  const total = items.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
    0,
  );
  if (!Number.isSafeInteger(total)) {
    throw new Error('The cart total is too large. Please reduce the quantities.');
  }
  return total;
}

function readCart() {
  const stored = localStorage.getItem(CART_KEY);
  if (stored === null) return [];

  const cart = JSON.parse(stored);
  if (cart?.currency !== 'INR' || !Array.isArray(cart.items)
    || !cart.items.every((item) => item
      && typeof item.id === 'string' && item.id.trim()
      && typeof item.title === 'string'
      && Number.isFinite(item.price) && item.price >= 0
      && Number.isSafeInteger(Math.round(item.price * 100))
      && item.price === Math.round(item.price * 100) / 100
      && Number.isSafeInteger(item.quantity) && item.quantity > 0)
    || new Set(cart.items.map((item) => item.id)).size !== cart.items.length) {
    throw new Error('Saved cart data is invalid. Clear eds-capstone-cart in browser storage to reset it.');
  }
  totalInPaise(cart.items);
  return cart.items;
}

function saveCart(items) {
  totalInPaise(items);
  localStorage.setItem(CART_KEY, JSON.stringify({ currency: 'INR', items }));
}

function unitPrice(product) {
  const value = String(product.unitPrice ?? product.price ?? '')
    .trim().replace(/^(?:₹|INR)\s*/, '');
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(value)) {
    throw new Error('This product needs a valid INR price or numeric unitPrice in the spreadsheet.');
  }
  const price = Number(value.replaceAll(',', ''));
  if (!Number.isSafeInteger(Math.round(price * 100))) {
    throw new Error('This product price is too large.');
  }
  return price;
}

function button(label, className) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.textContent = label;
  return element;
}

function cartIcon() {
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<path d="M2 3h3l3 12h11l3-9H6M9 20h.01M18 20h.01" />';
  return icon;
}

function createCart() {
  const links = [];
  const views = [];

  function perform(action, view) {
    try {
      action();
      return true;
    } catch (error) {
      console.error('Cart action failed:', error);
      const text = `Cart action failed: ${error.message}`;
      const targets = view ? [view] : [...views, ...links];
      targets.forEach((target) => {
        target.message.textContent = text;
      });
      return false;
    }
  }

  function render(items) {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    links.forEach(({ link, message }) => {
      link.querySelector('.cart-count').textContent = count;
      link.setAttribute('aria-label', `View cart (${count} items)`);
      message.textContent = '';
    });
    views.forEach((view) => {
      if (view.renderSummary) {
        view.renderSummary(items);
        return;
      }
      view.list.replaceChildren();
      view.message.textContent = items.length ? '' : 'Your cart is empty.';
      if (items.length) {
        view.checkout.href = '/checkout';
        view.checkout.removeAttribute('aria-disabled');
        view.checkout.removeAttribute('tabindex');
      } else {
        view.checkout.removeAttribute('href');
        view.checkout.setAttribute('aria-disabled', 'true');
        view.checkout.tabIndex = -1;
      }
      view.total.textContent = `Total: ${currency.format(totalInPaise(items) / 100)}`;

      items.forEach((item) => {
        const row = document.createElement('li');
        const name = document.createElement('h3');
        name.textContent = item.title;
        const price = document.createElement('p');
        price.textContent = `${currency.format(item.price)} each`;
        const lineTotal = document.createElement('p');
        lineTotal.textContent = `Subtotal: ${currency.format(
          (Math.round(item.price * 100) * item.quantity) / 100,
        )}`;

        const label = document.createElement('label');
        label.textContent = `Quantity for ${item.title}`;
        const quantity = document.createElement('input');
        quantity.type = 'number';
        quantity.min = '1';
        quantity.step = '1';
        quantity.required = true;
        quantity.value = item.quantity;
        label.append(quantity);

        quantity.addEventListener('change', () => {
          perform(() => {
            const nextQuantity = quantity.valueAsNumber;
            if (!quantity.reportValidity() || !Number.isSafeInteger(nextQuantity)) {
              throw new Error('Quantity must be a positive whole number.');
            }
            const latest = readCart();
            const selected = latest.find((entry) => entry.id === item.id);
            if (!selected) {
              throw new Error('This item is no longer in your cart. Please reload the page.');
            }
            selected.quantity = nextQuantity;
            saveCart(latest);
            render(latest);
            view.list.querySelectorAll('input')[latest.indexOf(selected)].focus();
          }, view);
          if (quantity.isConnected) quantity.value = item.quantity;
        });

        const remove = button(`Remove ${item.title}`, 'cart-remove');
        remove.addEventListener('click', () => perform(() => {
          const remaining = readCart().filter((entry) => entry.id !== item.id);
          saveCart(remaining);
          render(remaining);
          view.focusAfterRemove.focus();
        }, view));
        row.append(name, price, label, lineTotal, remove);
        view.list.append(row);
      });
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key === CART_KEY || event.key === null) {
      perform(() => render(readCart()));
    }
  });

  return {
    createCheckoutPage(block) {
      const summaryHeading = document.createElement('h2');
      summaryHeading.textContent = 'Order summary';
      const summaryList = document.createElement('ul');
      summaryList.className = 'checkout-items';
      const totals = document.createElement('dl');
      totals.className = 'checkout-totals';
      const summaryMessage = document.createElement('p');
      summaryMessage.setAttribute('role', 'status');
      const summaryNote = document.createElement('p');
      summaryNote.textContent = 'Review your items below. Shipping is not calculated. This demo does not collect payment; placing an order creates a mock order. To change quantities or remove items, return to your cart.';
      const actions = document.createElement('div');
      actions.className = 'checkout-actions';
      const editCart = document.createElement('a');
      editCart.href = '/cart';
      editCart.textContent = 'Back to Cart';
      const continueShopping = document.createElement('a');
      continueShopping.href = '/';
      continueShopping.textContent = 'Continue Shopping';
      const placeOrder = button('Place Order', 'checkout-place-order');
      placeOrder.hidden = true;
      const shipping = document.createElement('div');
      shipping.className = 'checkout-shipping';
      shipping.hidden = true;
      placeOrder.addEventListener('click', () => perform(() => {
        const items = readCart();
        if (!items.length) return;
        if (!isProfileComplete()) {
          window.location.href = '/account?redirect=checkout';
          return;
        }
        const order = saveOrder(items, totalInPaise(items) / 100);
        saveCart([]);
        window.location.href = `/checkout/complete?order=${encodeURIComponent(order.orderId)}`;
      }));
      actions.append(editCart, continueShopping, placeOrder);
      block.replaceChildren(...[
        summaryHeading, summaryMessage, summaryList, totals, shipping, summaryNote, actions,
      ]);

      const renderShipping = () => {
        const profile = getProfile();
        const heading = document.createElement('h2');
        heading.textContent = 'Shipping details';
        const details = document.createElement('p');
        const edit = document.createElement('a');
        edit.href = '/account?redirect=checkout';
        if (isProfileComplete(profile)) {
          details.textContent = `${profile.name}, ${profile.address}, ${profile.city} ${profile.pincode}. ${profile.email}, ${profile.phone}`;
          edit.textContent = 'Edit details';
          placeOrder.textContent = 'Place Order';
        } else {
          details.textContent = 'Add your contact and shipping details before placing the order.';
          edit.textContent = 'Add details';
          placeOrder.textContent = 'Add details to continue';
        }
        shipping.replaceChildren(heading, details, edit);
      };

      const view = {
        message: summaryMessage,
        renderSummary(items) {
          summaryList.replaceChildren();
          totals.replaceChildren();
          summaryMessage.textContent = items.length ? '' : 'Your cart is empty. Continue shopping to add products.';
          summaryNote.hidden = !items.length;
          placeOrder.hidden = !items.length;
          shipping.hidden = !items.length;
          if (!items.length) return;
          renderShipping();

          items.forEach((item) => {
            const row = document.createElement('li');
            const name = document.createElement('h3');
            name.textContent = item.title;
            const quantity = document.createElement('p');
            quantity.textContent = `Quantity: ${item.quantity}`;
            const price = document.createElement('p');
            price.textContent = `Unit price: ${currency.format(item.price)}`;
            const lineTotal = document.createElement('p');
            lineTotal.textContent = `Line total: ${currency.format(
              (Math.round(item.price * 100) * item.quantity) / 100,
            )}`;
            row.append(name, quantity, price, lineTotal);
            summaryList.append(row);
          });

          const subtotal = currency.format(totalInPaise(items) / 100);
          [
            ['Subtotal', subtotal],
            ['Shipping', 'Not calculated (demo)'],
            ['Estimated total (excluding shipping)', subtotal],
          ].forEach(([label, amount]) => {
            const term = document.createElement('dt');
            term.textContent = label;
            const value = document.createElement('dd');
            value.textContent = amount;
            totals.append(term, value);
          });
        },
      };
      views.push(view);
      perform(() => render(readCart()), view);
    },
    createPage(block) {
      const wrapper = document.createElement('div');
      wrapper.className = 'cart-content';
      const pageList = document.createElement('ul');
      pageList.className = 'cart-items';
      const pageTotal = document.createElement('p');
      pageTotal.className = 'cart-total';
      const actions = document.createElement('div');
      actions.className = 'cart-page-actions';
      const continueShopping = document.createElement('a');
      continueShopping.className = 'cart-link';
      continueShopping.href = '/';
      continueShopping.textContent = 'Continue Shopping';
      const proceed = document.createElement('a');
      proceed.className = 'cart-link';
      proceed.textContent = 'Proceed to Checkout';
      proceed.setAttribute('role', 'link');
      proceed.setAttribute('aria-disabled', 'true');
      proceed.tabIndex = -1;
      actions.append(continueShopping, proceed);
      const pageMessage = document.createElement('p');
      pageMessage.setAttribute('role', 'status');
      wrapper.append(pageList, pageTotal, actions, pageMessage);
      block.replaceChildren(wrapper);
      const view = {
        list: pageList,
        total: pageTotal,
        checkout: proceed,
        message: pageMessage,
        focusAfterRemove: continueShopping,
      };
      views.push(view);
      perform(() => render(readCart()), view);
    },
    createLink(className, iconOnly, message) {
      const link = document.createElement('a');
      link.className = className;
      link.href = '/cart';
      link.textContent = iconOnly ? '' : 'View Cart ';
      if (iconOnly) link.append(cartIcon());
      const count = document.createElement('span');
      count.className = 'cart-count';
      count.setAttribute('aria-hidden', 'true');
      link.append(count);
      links.push({ link, message });
      perform(() => render(readCart()), { message });
      return link;
    },
    addProduct(product, message, quantity = 1) {
      return perform(() => {
        const id = String(product.id ?? '').trim();
        if (!id) throw new Error('This product is missing its spreadsheet ID.');
        if (!Number.isSafeInteger(quantity) || quantity < 1) {
          throw new Error('The quantity must be a whole number of at least 1.');
        }
        const price = unitPrice(product);
        const items = readCart();
        const existing = items.find((item) => item.id === id);
        if (existing) {
          existing.quantity += quantity;
          existing.price = price;
          if (!Number.isSafeInteger(existing.quantity)) {
            throw new Error('The quantity is too large.');
          }
        } else {
          items.push({
            id, title: product.title || 'Product', price, quantity,
          });
        }
        saveCart(items);
        render(items);
        message.textContent = `${product.title || 'Product'} added to cart.`;
      }, { message });
    },
  };
}

function getCart() {
  if (!cartController) cartController = createCart();
  return cartController;
}

export function decorateCartNavigation(tools) {
  const message = document.createElement('span');
  message.className = 'nav-cart-status';
  message.setAttribute('role', 'status');
  const link = getCart().createLink('nav-cart-button', true, message);
  tools.append(link, message);
  return link;
}

export function decorateCartPage(block) {
  getCart().createPage(block);
}

export function addToCart(product, message, quantity = 1) {
  return getCart().addProduct(product, message, quantity);
}

export function decorateCheckoutPage(block) {
  getCart().createCheckoutPage(block);
}

export function decorateProductCart(product, container, getQuantity) {
  const actions = document.createElement('div');
  actions.className = 'product-details-actions';
  const add = button('Add to Cart', 'product-details-add');
  const message = document.createElement('p');
  message.className = 'product-details-status';
  message.setAttribute('role', 'status');
  add.prepend(cartIcon());
  add.addEventListener('click', () => getCart().addProduct(product, message, getQuantity()));
  actions.append(add, getCart().createLink('product-details-view-cart', false, message));
  container.append(actions, message);
}

export default function decorateCart(product, content) {
  const actions = document.createElement('div');
  actions.className = 'all-light-details-actions';
  const add = button('Add to Cart', 'all-light-details-add');
  const message = document.createElement('p');
  message.setAttribute('role', 'status');
  add.prepend(cartIcon());
  add.addEventListener('click', () => getCart().addProduct(product, message));
  actions.append(add, getCart().createLink('all-light-details-view-cart', false, message));
  content.append(actions, message);
}

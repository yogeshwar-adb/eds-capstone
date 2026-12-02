import {
  PROFILE_FIELDS, getProfile, saveProfile, getOrders,
} from '../../scripts/account.js';

export default function decorate(block) {
  const profile = getProfile() || {};
  const redirect = new URLSearchParams(window.location.search).get('redirect');

  const form = document.createElement('form');
  form.className = 'account-overview-form';

  PROFILE_FIELDS.forEach(({
    name, label, type, autocomplete, pattern,
  }) => {
    const id = `account-${name}`;
    const wrapper = document.createElement('div');
    wrapper.className = 'account-overview-field';
    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = label;
    const input = document.createElement('input');
    Object.assign(input, {
      id, name, type, autocomplete, required: true, value: profile[name] || '',
    });
    if (pattern) input.pattern = pattern;
    wrapper.append(labelEl, input);
    form.append(wrapper);
  });

  const status = document.createElement('p');
  status.className = 'account-overview-status';
  status.setAttribute('role', 'status');

  const save = document.createElement('button');
  save.type = 'submit';
  save.className = 'button';
  save.textContent = 'Save details';
  form.append(save, status);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, String(value).trim()]),
    );
    saveProfile(data);
    if (redirect === 'checkout') {
      window.location.href = '/checkout';
      return;
    }
    status.textContent = 'Your details have been saved.';
  });

  const orders = document.createElement('p');
  const ordersLink = document.createElement('a');
  ordersLink.href = '/account/orders';
  ordersLink.textContent = `View orders (${getOrders().length})`;
  orders.append(ordersLink);

  block.replaceChildren(form, orders);
}

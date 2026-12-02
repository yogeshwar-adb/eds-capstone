const ORDERS_KEY = 'eds-capstone-orders';
const PROFILE_KEY = 'eds-capstone-profile';

export const PROFILE_FIELDS = [
  {
    name: 'name', label: 'Full name', type: 'text', autocomplete: 'name',
  },
  {
    name: 'email', label: 'Email', type: 'email', autocomplete: 'email',
  },
  {
    name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel', pattern: '[0-9+ ]{10,15}',
  },
  {
    name: 'address', label: 'Address', type: 'text', autocomplete: 'street-address',
  },
  {
    name: 'city', label: 'City', type: 'text', autocomplete: 'address-level2',
  },
  {
    name: 'pincode', label: 'PIN code', type: 'text', autocomplete: 'postal-code', pattern: '[0-9]{6}',
  },
];

export function getProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY));
    return saved && typeof saved === 'object' ? saved : null;
  } catch (e) {
    return null;
  }
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function isProfileComplete(profile = getProfile()) {
  return !!profile && PROFILE_FIELDS.every(({ name }) => String(profile[name] || '').trim());
}

const mockOrders = [
  {
    orderId: 'LUM-100002', date: '2026-11-18', status: 'Delivered', total: 7498, itemsCount: 2,
  },
  {
    orderId: 'LUM-100001', date: '2026-10-05', status: 'Shipped', total: 3299, itemsCount: 1,
  },
];

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export function formatMoney(value) {
  return currency.format(value);
}

function readSaved() {
  try {
    const orders = JSON.parse(localStorage.getItem(ORDERS_KEY));
    return Array.isArray(orders) ? orders : [];
  } catch (e) {
    return [];
  }
}

export function getOrders() {
  return [...readSaved(), ...mockOrders];
}

export function getOrder(orderId) {
  return getOrders().find((order) => order.orderId === orderId);
}

export function saveOrder(items, total) {
  const order = {
    orderId: `LUM-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`,
    date: new Date().toISOString().slice(0, 10),
    status: 'Processing',
    total,
    itemsCount: items.reduce((sum, item) => sum + item.quantity, 0),
    customer: getProfile(),
    items: items.map(({
      id, title, price, quantity,
    }) => ({
      id, title, price, quantity,
    })),
  };
  localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...readSaved()]));
  return order;
}

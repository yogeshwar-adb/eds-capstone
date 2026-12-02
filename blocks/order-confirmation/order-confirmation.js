import { getOrder, formatMoney } from '../../scripts/account.js';

export default function decorate(block) {
  const order = getOrder(new URLSearchParams(window.location.search).get('order'));
  const summary = document.createElement('p');
  if (!order) {
    summary.textContent = 'We could not find this order. You can review your orders from your account.';
    block.replaceChildren(summary);
    return;
  }
  summary.textContent = `Order ${order.orderId} placed on ${order.date}. ${order.itemsCount} item(s), total ${formatMoney(order.total)}. Status: ${order.status}.`;
  const content = [summary];
  if (order.customer) {
    const {
      name, address, city, pincode, email,
    } = order.customer;
    const shipping = document.createElement('p');
    shipping.textContent = `Shipping to ${name}, ${address}, ${city} ${pincode}. Confirmation sent to ${email}.`;
    content.push(shipping);
  }
  block.replaceChildren(...content);
}

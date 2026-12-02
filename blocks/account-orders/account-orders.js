import { getOrders, formatMoney } from '../../scripts/account.js';

export default function decorate(block) {
  const orders = getOrders();
  const table = document.createElement('table');
  const head = table.createTHead().insertRow();
  ['Order', 'Date', 'Status', 'Items', 'Total'].forEach((label) => {
    const th = document.createElement('th');
    th.textContent = label;
    head.append(th);
  });
  const body = table.createTBody();
  orders.forEach((order) => {
    const row = body.insertRow();
    [
      order.orderId, order.date, order.status, order.itemsCount, formatMoney(order.total),
    ].forEach((value) => {
      row.insertCell().textContent = value;
    });
  });
  block.replaceChildren(table);
}

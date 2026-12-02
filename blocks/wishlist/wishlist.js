import { addToCart } from '../../scripts/cart.js';
import { getWishlist, removeFromWishlist, onWishlistChange } from '../../scripts/wishlist.js';

function actionButton(label, className) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.textContent = label;
  return element;
}

export default function decorate(block) {
  const list = document.createElement('ul');
  list.className = 'wishlist-items';
  const message = document.createElement('p');
  message.className = 'wishlist-status';
  message.setAttribute('role', 'status');

  const empty = document.createElement('p');
  empty.className = 'wishlist-empty';
  empty.innerHTML = 'Your wishlist is empty. <a href="/">Continue shopping</a>';

  const render = (items) => {
    list.replaceChildren();
    list.hidden = !items.length;
    empty.hidden = !!items.length;
    if (!items.length) return;
    items.forEach((item) => {
      const row = document.createElement('li');
      row.className = 'wishlist-item';

      if (item.image) {
        const img = document.createElement('img');
        img.src = `${item.image}?width=300&format=webply&optimize=medium`;
        img.alt = item.title;
        img.loading = 'lazy';
        row.append(img);
      }

      const info = document.createElement('div');
      info.className = 'wishlist-item-info';
      const title = document.createElement('h3');
      const link = document.createElement('a');
      link.href = item.url || '#';
      link.textContent = item.title;
      title.append(link);
      const price = document.createElement('p');
      price.className = 'wishlist-item-price';
      price.textContent = item.price || '';
      info.append(title, price);

      const actions = document.createElement('div');
      actions.className = 'wishlist-item-actions';
      const move = actionButton('Move to Cart', 'wishlist-move');
      move.addEventListener('click', () => {
        if (addToCart(item, message)) removeFromWishlist(item.id);
      });
      const remove = actionButton('Remove', 'wishlist-remove');
      remove.setAttribute('aria-label', `Remove ${item.title} from wishlist`);
      remove.addEventListener('click', () => {
        removeFromWishlist(item.id);
        message.textContent = `${item.title} removed from wishlist.`;
      });
      actions.append(move, remove);

      row.append(info, actions);
      list.append(row);
    });
  };

  render(getWishlist());
  onWishlistChange(render);
  block.replaceChildren(message, list, empty);
}

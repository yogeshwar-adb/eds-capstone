import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const picture = row.querySelector('picture');
    const link = row.querySelector('a');
    const label = cells
      .map((cell) => cell.textContent.trim())
      .find((text) => text && text !== link?.textContent.trim())
      || link?.textContent.trim();
    if (!picture && !label) return;

    const li = document.createElement('li');
    const card = document.createElement(link ? 'a' : 'div');
    card.className = 'categories-card';
    if (link) {
      card.href = link.href;
      card.setAttribute('aria-label', label);
    }

    if (picture) {
      const img = picture.querySelector('img');
      const imageWrap = document.createElement('div');
      imageWrap.className = 'categories-card-image';
      imageWrap.append(createOptimizedPicture(img.src, img.alt || label || '', false, [{ width: '600' }]));
      card.append(imageWrap);
    }

    if (label) {
      const title = document.createElement('span');
      title.className = 'categories-card-title';
      title.textContent = label;
      card.append(title);
    }

    li.append(card);
    ul.append(li);
  });

  block.replaceChildren(ul);
}

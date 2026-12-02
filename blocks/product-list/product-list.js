import { decoratePageSearch, matchesSearch } from '../../scripts/search.js';

const PAGE_SIZE = 8;

// Case, spacing and singular/plural insensitive ("Floor Lamps" matches "Floor Lamp")
function normalizeCategory(value = '') {
  return String(value).trim().toLowerCase().replace(/s$/, '');
}

function createButton(label, className) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  return button;
}

function createProductItem(product) {
  const item = document.createElement('li');
  item.className = 'product-list-item';

  // Image
  if (product.image) {
    console.log('Image URL:', product.image);

    const image = document.createElement('img');
    image.className = 'product-list-image';
    image.src = product.image;
    image.alt = product.title || 'Product image';
    image.loading = 'lazy';

    image.onload = () => {
      console.log('Loaded:', product.image);
    };

    image.onerror = () => {
      console.error('Failed to load image:', product.image);

      image.src = 'https://placehold.co/400x300?text=No+Image';
    };

    item.append(image);
  }

  const content = document.createElement('div');
  content.className = 'product-list-content';

  const title = document.createElement('h3');
  title.textContent = product.title || 'Untitled Product';

  const description = document.createElement('p');
  description.className = 'product-list-description';
  description.textContent = product.description || '';

  const category = document.createElement('p');
  category.className = 'product-list-category';
  category.textContent = product.category
    ? `Category: ${product.category}`
    : '';

  const price = document.createElement('p');
  price.className = 'product-list-price';
  price.textContent = product.price || '';

  content.append(
    title,
    description,
    category,
    price,
  );

  item.append(content);

  const shopButton = document.createElement('a');
  shopButton.className = 'product-list-checkout';
  shopButton.textContent = product.buttonText || 'Shop Now';
  const productHref = (typeof product.link === 'string' && product.link.trim())
    || product.path;
  if (typeof productHref === 'string' && productHref.trim()) {
    shopButton.href = productHref.trim();
  } else {
    shopButton.setAttribute('aria-disabled', 'true');
    console.warn('Missing product link:', product.title);
  }

  item.append(shopButton);

  return item;
}

export default async function decorate(block) {
  const sourceLink = block.querySelector('a');
  const sourceUrl = new URL(sourceLink ? sourceLink.href : '/query-index.json', window.location.href);
  const jsonPath = `${sourceUrl.origin}${sourceUrl.pathname}`;
  const pathCategory = window.location.pathname.match(/^\/category\/([^/]+)/)?.[1] || '';
  const category = new URLSearchParams(window.location.search).get('category')?.trim()
    || sourceUrl.searchParams.get('category')?.trim()
    || decodeURIComponent(pathCategory).replace(/-/g, ' ');

  console.log('Fetching JSON from:', jsonPath);

  block.textContent = '';

  const query = new URLSearchParams(window.location.search).get('q')?.trim() || '';
  const productResults = document.createElement('div');
  block.append(productResults);
  if (query) {
    const heading = document.createElement('h2');
    heading.textContent = `Products matching "${query}"`;
    const clear = document.createElement('a');
    clear.href = '/all-lights';
    clear.textContent = 'Clear search';
    block.prepend(heading, clear);
    const pageResults = document.createElement('section');
    pageResults.className = 'product-list-page-results';
    block.append(pageResults);
    decoratePageSearch(pageResults, query);
  }

  const status = document.createElement('p');
  status.className = 'product-list-status';
  status.textContent = 'Loading products...';
  status.setAttribute('role', 'status');

  productResults.append(status);

  try {
    const response = await fetch(jsonPath);

    if (!response.ok) {
      throw new Error(
        `Request failed with status ${response.status}`,
      );
    }

    const json = await response.json();

    console.log('JSON Response:', json);

    if (!Array.isArray(json.data)) {
      throw new Error('The product spreadsheet has an invalid data format.');
    }
    const products = json.data
      .filter((product) => !category
        || normalizeCategory(product.category) === normalizeCategory(category))
      .filter((product) => !query || matchesSearch(product, query));

    productResults.textContent = '';

    if (!products.length) {
      status.textContent = query ? `No products found for "${query}".` : 'No products available.';
      productResults.append(status);
      return;
    }

    const list = document.createElement('ul');
    list.className = 'product-list-items';

    const pagination = document.createElement('nav');
    pagination.className =
      'product-list-pagination';

    const previousButton = createButton(
      'Previous',
      'product-list-previous',
    );

    const pageInfo =
      document.createElement('span');

    pageInfo.className =
      'product-list-page-info';

    pageInfo.setAttribute(
      'aria-live',
      'polite',
    );

    const nextButton = createButton(
      'Next',
      'product-list-next',
    );

    pagination.append(
      previousButton,
      pageInfo,
      nextButton,
    );

    let currentPage = 1;

    const totalPages = Math.ceil(
      products.length / PAGE_SIZE,
    );

    function renderPage() {
      const start =
        (currentPage - 1) * PAGE_SIZE;

      const end = start + PAGE_SIZE;

      const pageProducts =
        products.slice(start, end);

      list.textContent = '';

      pageProducts.forEach((product) => {
        list.append(
          createProductItem(product),
        );
      });

      pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

      previousButton.disabled =
        currentPage === 1;

      nextButton.disabled =
        currentPage === totalPages;
    }

    previousButton.addEventListener(
      'click',
      () => {
        if (currentPage > 1) {
          currentPage--;
          renderPage();
        }
      },
    );

    nextButton.addEventListener(
      'click',
      () => {
        if (currentPage < totalPages) {
          currentPage++;
          renderPage();
        }
      },
    );

    productResults.append(list, pagination);

    renderPage();
  } catch (error) {
    console.error(
      'Unable to load products:',
      error,
    );

    status.textContent =
      'Unable to load products.';

    status.classList.add(
      'product-list-error',
    );
    productResults.replaceChildren(status);
  }
}

import decorateCart from '../../scripts/cart.js';

export default async function decorate(block) {
  const source = (
    block.querySelector('a')?.getAttribute('href')
    || block.textContent.trim()
  );
  const id = new URLSearchParams(window.location.search).get('id');

  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = 'Loading product...';
  block.replaceChildren(status);

  try {
    if (!id) {
      throw new Error('No product selected. Please select a product from All Lights.');
    }

    if (!source) {
      throw new Error('The product spreadsheet URL is missing.');
    }

    const response = await fetch(source);

    if (!response.ok) {
      throw new Error('Unable to load product data. Please try again later.');
    }

    const json = await response.json();

    if (!Array.isArray(json.data)) {
      throw new Error('The spreadsheet has an invalid product data format.');
    }

    const product = json.data.find(
      (row) => row && String(row.id).trim() === id,
    );

    if (!product) {
      throw new Error('Product not found. Please select another product.');
    }

    const layout = document.createElement('div');
    layout.className = 'all-light-details-layout';

    if (product.image) {
      const image = document.createElement('img');
      image.className = 'all-light-details-image';
      image.src = product.image;
      image.alt = product.title || 'Product image';
      layout.append(image);
    }

    const content = document.createElement('div');
    content.className = 'all-light-details-content';

    const title = document.createElement('h1');
    title.textContent = product.title || 'Product details';
    content.append(title);

    const fields = [
      ['category', product.category],
      ['description', product.description],
      ['price', product.price],
    ];

    fields.forEach(([name, value]) => {
      if (value) {
        const paragraph = document.createElement('p');
        paragraph.className = `all-light-details-${name}`;
        paragraph.textContent = value;
        content.append(paragraph);
      }
    });

    const backLink = document.createElement('a');
    backLink.className = 'all-light-details-back';
    backLink.href = '/all-lights';
    backLink.textContent = 'Back to All Lights';

    content.append(backLink);
    layout.append(content);
    block.replaceChildren(layout);
    decorateCart(product, content);
  } catch (error) {
    console.error('Unable to display product details:', error);
    status.textContent = error.message;
    status.className = 'all-light-details-error';
  }
}

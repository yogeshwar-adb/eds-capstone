export function matchesSearch(item, query) {
  const text = [
    item.id, item.title, item.description, item.category, item.path, item.tags, item.text,
  ].flat().filter((value) => typeof value === 'string').join(' ').toLocaleLowerCase();
  return query.toLocaleLowerCase().split(/\s+/).filter(Boolean)
    .every((term) => text.includes(term));
}

export function decorateSearchNavigation(tools) {
  const search = document.createElement('details');
  search.className = 'nav-search';
  const toggle = document.createElement('summary');
  toggle.setAttribute('aria-label', 'Search website');
  toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';

  const form = document.createElement('form');
  form.role = 'search';
  form.action = '/all-lights';
  form.method = 'get';

  const label = document.createElement('label');
  label.textContent = 'Search products and pages';
  const input = document.createElement('input');
  input.type = 'search';
  input.name = 'q';
  input.required = true;
  input.value = new URLSearchParams(window.location.search).get('q') || '';
  label.append(input);

  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'nav-search-submit';
  submit.textContent = 'Search';
  form.append(label, submit);
  search.append(toggle, form);

  const authoredIcon = tools.querySelector('.icon-search');
  const paragraph = authoredIcon?.closest('p');
  if (paragraph && paragraph.textContent.trim() === ''
    && paragraph.querySelectorAll('.icon').length === 1) {
    paragraph.replaceWith(search);
  } else {
    authoredIcon?.remove();
    tools.prepend(search);
  }

  search.addEventListener('toggle', () => {
    if (search.open) input.focus();
  });
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      search.open = false;
      toggle.focus();
    }
  });
}

async function loadPageIndex() {
  const pages = [];
  let total;
  /* eslint-disable no-await-in-loop -- Index offsets depend on preceding response sizes. */
  do {
    const url = new URL('/query-index.json', window.location.origin);
    url.searchParams.set('limit', '500');
    url.searchParams.set('offset', pages.length);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Website index request failed (${response.status}). Configure /query-index.json in AEM Index Admin.`);
    }
    const json = await response.json();
    if (!Array.isArray(json.data) || !Number.isSafeInteger(json.total)
      || json.total < pages.length + json.data.length || json.offset !== pages.length
      || (!json.data.length && pages.length < json.total)) {
      throw new Error('The website search index has an invalid format or pagination.');
    }
    pages.push(...json.data);
    total = json.total;
  } while (pages.length < total);
  /* eslint-enable no-await-in-loop */
  return pages;
}

export async function decoratePageSearch(container, query) {
  const heading = document.createElement('h2');
  heading.textContent = 'Website pages';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = 'Searching website pages...';
  container.append(heading, status);

  try {
    const pages = await loadPageIndex();
    const results = pages.filter((page) => {
      if (!page || typeof page.path !== 'string'
        || !page.path.startsWith('/') || page.path.startsWith('//')
        || new URL(page.path, window.location.origin).origin !== window.location.origin) {
        console.warn('Skipping search index entry with an invalid page path:', page);
        return false;
      }
      return !/(?:^|[\s,])noindex(?:$|[\s,])/i.test(page.robots || '')
        && matchesSearch(page, query);
    });
    status.textContent = results.length
      ? `${results.length} website page(s) found for "${query}".`
      : `No website pages found for "${query}".`;
    const list = document.createElement('ul');
    results.forEach((page) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = page.path;
      link.textContent = page.title || page.path;
      item.append(link);
      if (page.description) {
        const description = document.createElement('p');
        description.textContent = page.description;
        item.append(description);
      }
      list.append(item);
    });
    container.append(list);
  } catch (error) {
    console.error('Unable to search website pages:', error);
    status.className = 'product-list-search-error';
    status.textContent = 'Website page search is unavailable. The site search index must be configured. Product search is separate and can still work.';
  }
}

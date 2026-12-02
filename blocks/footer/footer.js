import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  // load footer as fragment
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/footer';
  const fragment = await loadFragment(footerPath);

  // decorate footer DOM
  block.textContent = '';
  const footer = document.createElement('div');
  while (fragment.firstElementChild) footer.append(fragment.firstElementChild);

  // sections with lists become columns; the last section without a list is the legal strip
  const sections = [...footer.children];
  const last = sections[sections.length - 1];
  const legal = sections.length > 1 && !last.querySelector('ul') ? last : null;
  const columns = document.createElement('div');
  columns.className = 'footer-columns';
  sections.filter((section) => section !== legal).forEach((section) => {
    section.classList.add('footer-column');
    columns.append(section);
  });
  // quick links: first 4 menu links, skipping the brand section and Home
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
  const navFragment = await loadFragment(navPath);
  const menuLinks = navFragment
    ? [...(navFragment.children[1] || navFragment).querySelectorAll('a[href]')]
      .filter((a) => new URL(a.href, window.location).pathname !== '/')
      .slice(0, 4)
    : [];
  if (menuLinks.length) {
    const quickLinks = document.createElement('div');
    quickLinks.className = 'footer-column footer-quick-links';
    const heading = document.createElement('p');
    heading.textContent = 'Quick Links';
    quickLinks.append(heading);
    menuLinks.forEach((a) => {
      const p = document.createElement('p');
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      link.textContent = a.textContent.trim();
      p.append('• ', link);
      quickLinks.append(p);
    });
    columns.prepend(quickLinks);
  }
  footer.append(columns);
  if (legal) {
    legal.classList.add('footer-legal');
    footer.append(legal);
  }

  footer.className = 'footer-content';
  block.append(footer);
}

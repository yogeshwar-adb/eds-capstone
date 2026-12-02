# Your Project's Title...
Your project's description...

## Environments
- Preview: https://main--eds-capstone--yogeshwar-adb.aem.page/
- Live: https://main--eds-capstone--yogeshwar-adb.aem.live/

## Documentation

Before using the aem-boilerplate, we recommend you to go through the documentation on https://www.aem.live/docs/ and more specifically:
1. [Developer Tutorial](https://www.aem.live/developer/tutorial)
2. [The Anatomy of a Project](https://www.aem.live/developer/anatomy-of-a-project)
3. [Web Performance](https://www.aem.live/developer/keeping-it-100)
4. [Markup, Sections, Blocks, and Auto Blocking](https://www.aem.live/developer/markup-sections-blocks)

## Installation

```sh
npm i
```

## Linting

```sh
npm run lint
```

## Product details and demo cart

In da.live, keep an **All Light Details** block with the product spreadsheet
URL (for example `/sheets/all-lights.json`) in its content cell. Product links
use `/all-light-details?id=light-001`. Each spreadsheet row needs a unique `id`,
`title`, `description`, `category`, `price`, and `image`. The product-list
`link` column supplies the Shop Now destination.

The details page provides an Add to Cart icon. Every page using the shared
header has a navigation cart icon with an item count linking to `/cart`.
Add to Cart saves the item and shows an inline confirmation without a popup.
Counts update when the cart
changes, including in another tab. No da.live nav link or icon cell is needed.
Optionally add a `unitPrice` column containing a plain numeric INR
amount (for example `2999` or `2999.50`); otherwise the cart parses `price`
values such as `₹2,999`. Preview/publish the spreadsheet and page content
separately from deploying code.

For the full cart page, create `/cart` in da.live with a **Cart** block and a
placeholder content row (no spreadsheet link is needed). Preview/publish the
page. The block replaces the placeholder with saved cart items, quantities,
unit prices, subtotals, and total. Quantity updates and removal happen on this
page; the page and header count stay in sync using shared storage.

The page's **Continue Shopping** link opens `/all-lights`; **Proceed to Checkout**
opens `/checkout` and is unavailable when the cart is empty. Create `/checkout`
in da.live with a heading and a **Checkout** block containing a placeholder row,
then preview/publish it. The Checkout block reads the same saved cart and shows
read-only items, quantities, unit prices, line totals, subtotal, a shipping
placeholder, and an estimated total excluding shipping. It updates when the
shared cart changes, including in another tab. Empty carts show a shopping link;
invalid saved data shows an error. This review page does not place an order,
clear the cart, or save a checkout snapshot.

The cart is stored as JSON under localStorage key `eds-capstone-cart`.
Items contain `id`, `title`, `price`, and `quantity`. Amounts are INR rupees.
Checkout keeps the cart. The old popup and demo-checkout snapshot flow have
been removed; any previously saved snapshot is no longer used.
Inspect the cart using browser DevTools > Application > Local Storage.

This is a browser-local demo, not payment processing or a server-side order.
Data does not follow users between devices or different site origins
(localhost, preview, and live have separate storage). Storage can be edited
or cleared by the user. EDS does not provide an order database automatically;
a real checkout needs a commerce/backend API to validate prices, inventory,
payments, and persist orders. Do not store payment or personal data here.

## Website search

The shared navigation search opens `/all-lights?q=...`. The Product List block
filters product titles, descriptions, categories, and IDs using the existing
spreadsheet and also lists matching website pages. All search terms must match,
regardless of case. Clear search restores the full product list.

Website pages come from `/query-index.json`, including all result batches.
Search uses indexed `title`, `description`, `path`, `category`, `tags`, and
optional `text`; pages marked `noindex` are excluded. This is not a crawler:
unpublished or unindexed content cannot appear in the results.

If `/query-index.json` returns 404, configure it outside this repository:

1. Open [AEM Index Admin](https://tools.aem.live/tools/index-admin/index.html)
   and connect organization `yogeshwar-adb`, site `eds-capstone`.
2. Add/configure the index serving `/query-index.json`. Include public website
   pages and exclude nav/footer fragments and other non-page content.
3. Configure `title`, `description`, `robots`, and optionally `category` and
   `tags`. Page paths are supplied by the index. To search body content too,
   configure a `text` property selecting `main` and extracting `textContent(el)`.
4. In da.live, give pages meaningful Title and Description metadata. Publish
   pages that should appear in search, then use **Reindex** in Index Admin.
5. Verify `/query-index.json` returns `data`, `total`, `offset`, and `limit`,
   then test the navigation search.

The default index contains published pages, even on a preview host. See
[AEM indexing documentation](https://www.aem.live/developer/indexing).
Missing or failed indexes show an explicit error without hiding product matches.

## Local development

1. Create a new repository based on the `aem-boilerplate` template
1. Add the [AEM Code Sync GitHub App](https://github.com/apps/aem-code-sync) to the repository
1. Install the [AEM CLI](https://github.com/adobe/helix-cli): `npm install -g @adobe/aem-cli`
1. Start AEM Proxy: `aem up` (opens your browser at `http://localhost:3000`)
1. Open the `eds-capstone` directory in your favorite IDE and start coding :)

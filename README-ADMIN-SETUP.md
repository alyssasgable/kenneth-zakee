# Kenneth Zakee — simple product admin

This update keeps the existing static storefront and adds a minimal Sveltia CMS product manager. Each product needs only a photo. Price and payment link are optional.

## Product fields

- **Product Photo** — required; upload the primary image.
- **Additional Photos** — optional; add as many gallery images as you need. Click a product photo on the storefront to browse its gallery; on touchscreens, pinch to zoom.
- **Price** — optional; shown only when entered.
- **Payment Link** — optional; if blank, the storefront uses the default Stripe link configured in `script.js`.

The public shop displays each product's primary photo, optional price, and a Purchase link. Additional photos appear in a navigable lightbox gallery. The site does not require a product title, description, category, inventory field, database, or custom application backend.

## Install

1. Copy this package's contents into the root of the existing website repository.
2. Edit `admin/config.yml` and replace `YOUR_GITHUB_USERNAME/YOUR_REPOSITORY` with the GitHub owner/repository, and replace the Worker URL after deploying Sveltia CMS Additions.
3. Commit and push to GitHub. GitHub Pages will publish the updated static site.
4. Deploy Sveltia CMS Additions to Cloudflare using the official guide: https://sveltiacms.app/docs/additions/setup
5. In the Cloudflare Worker setup wizard, create the first admin and connect the GitHub repository. Install its GitHub App on this repository only.
6. Open `/admin/`, sign in, and add products under **Products → Product Catalog**.

## Cloudflare Pages later

Connect this same GitHub repository to Cloudflare Pages. Use the repository root, no build command, and no build output directory override. Add the custom domain. Update `site_url` in `admin/config.yml` and add the new domain to the Sveltia Additions allowed-domain settings.

## Stripe payment link

The fallback currently configured is:

`https://buy.stripe.com/test_9B6bJ10cl0Ed8Fxdkq1Jm00`

**Important:** this URL contains `/test_` and is a Stripe test-mode payment link. It is for testing only and will not collect real customer payments. Replace `DEFAULT_PAYMENT_LINK` in `script.js` with a live Stripe Payment Link before accepting purchases. A product-specific Payment Link entered in the CMS overrides the default.

## Local preview

Run `python3 -m http.server 8000` from the website root and open `http://localhost:8000`. The CMS login at `/admin/` needs the configured Worker and GitHub repository.

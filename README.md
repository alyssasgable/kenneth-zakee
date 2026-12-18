# Kenneth Zakee — static artist website

A no-build HTML/CSS/JavaScript website. It runs locally by opening `index.html` and can be deployed to GitHub Pages or Cloudflare Pages.

## Files

- `index.html` — page structure and content sections
- `styles.css` — responsive layout, colors, motion, textile-inspired visual treatment
- `script.js` — product rendering, marquee, scroll reveals, mobile navigation
- `config.js` — artist contact details, social URLs, products, Square links, and image paths
- `assets/artwork/` — temporary SVG artwork placeholders
- `assets/textileTexture.jpeg` — original geometric textile-inspired repeat pattern used in the animated story and studio feature
- `assets/brand/logo-options-reference.webp` — supplied logo-options image for reference; it is not used as the site logo because it contains six options in one image

## First setup

1. Open `config.js`.
2. Replace `hello@example.com` with the artist's real email address.
3. Replace the Instagram and Facebook URLs with the artist's actual profile URLs.
4. Confirm the phone number.
5. Replace each temporary SVG in `assets/artwork/` with the artist's real photography. Keep the same filenames, or update the corresponding image paths in `config.js` and `index.html`.
6. Update each product's title, category, price, description, image, and status in `config.js`.

The supplied SVGs are clearly labeled placeholders, not photographs of the artist's actual work.

## Square setup

The product cards read `squareUrl` from `config.js`.

1. The artist should own and control their Square account.
2. Create a Square Payment Link for each item in Square Dashboard.
3. Paste each item's checkout URL into that item's `squareUrl` field in `config.js`.
4. If `squareUrl` is blank, the card shows an email inquiry link instead of a purchase button.

This starter uses manually maintained product information. It does **not** automatically sync Square inventory, stock, or product edits. For automatic catalog synchronization, add a small backend/serverless function using the Square Catalog API later. Never put a Square access token or secret in `config.js` or any browser JavaScript.

## MailerLite setup

1. Create the artist's MailerLite account and a signup form.
2. In MailerLite, choose the embedded form option and copy its embed code.
3. In `index.html`, find `<!-- Replace this block with the MailerLite embedded form code. See README.md. -->` inside `#newsletter-form-wrap`.
4. Replace the `.newsletter-placeholder` paragraph and comment with MailerLite's supplied embed code.
5. Test signup, confirmation, unsubscribe, and mobile display.

MailerLite plan limits and features can change; check its current plan before promising a particular allowance.

## Preview locally

You can double-click `index.html`. For a local web server, from this folder run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to GitHub Pages

1. Create a GitHub repository, for example `kenneth-zakee-site`.
2. Upload the contents of this folder to the repository root (not the parent folder).
3. In GitHub, open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. GitHub will provide the published URL. Add a custom domain later in Pages settings and configure the DNS records it provides.

Cloudflare Pages is also a good option: create a Pages project connected to the GitHub repository and use the root directory as the project directory. No build command is needed; leave the build command blank.

## Motion and accessibility

The flowing textile-like background, looping artwork strip, hero entrance, and scroll reveals are CSS/JavaScript effects. The site respects `prefers-reduced-motion` for visitors who request less animation.

## Before launch checklist

- Replace all placeholder SVGs with approved artwork and artist photos.
- Choose one final logo from the supplied logo-options image and provide a clean, transparent logo file if you want to use it instead of the text wordmark.
- Add the real domain email and social links.
- Add Square payment links and test a low-value test transaction or Square's test workflow where available.
- Add the MailerLite form and verify consent/unsubscribe behavior.
- Check image rights, product availability, prices, shipping/pickup details, and privacy policy before taking orders.

## Textile motion section

The homepage includes a POLA-inspired, scroll-linked textile scene. The updated textile treatment uses an original geometric repeat pattern with layered bands, diamonds, and stepped motifs inspired by West African strip-woven textile geometry. Woven ribbons and artwork fragments shift at different rates as the visitor scrolls. It uses CSS transforms and a small requestAnimationFrame scroll handler; it does not hijack scrolling. Visitors who enable reduced motion receive a static composition. Replace the SVG placeholders in `assets/artwork/` with Kenneth's real artwork photos to make this section feel much more personal.

## Artist biography and studio

The About section now includes the supplied artist biography and artist statement. The Studio section lists Kenneth Zakee Studio at ArtsXChange, 2148 Newnan Street, Suite 112, East Point, GA 30344, with a Google Maps directions link. Confirm the address and studio visiting arrangements with the artist before publishing. The biography omits the ambiguous age/tenure phrase from the supplied source; confirm the intended wording if you want it included.

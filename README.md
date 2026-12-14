# North Star Bakery

A four-page, mobile-first static website for a handmade neighborhood bakery. It uses plain HTML and one shared CSS file, with local image and audio assets.

## Preview locally

Open `index.html` directly in a browser, or run a simple local server from the repository root:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000. No package installation or build step is required.

## Pages

- `index.html` — Home, welcome, and featured Signature Loaf
- `products.html` — Our Baking: breads, pastries, and cakes
- `about.html` — Our Story, bakery hours, and local audio sample
- `contact.html` — Preorder & Contact demonstration form

## Assets

- `style.css` — shared responsive stylesheet
- `images/` — local SVG illustrations, favicon, and homepage screenshot
- `media/morning-bell.wav` — local audio sample

The site uses a cream, espresso, terracotta, and sage palette. Its preorder/contact form is only a front-end demonstration using `action="#"`; it does not submit data or process orders.

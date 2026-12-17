# North Star Bakery

A responsive, four-page website for a handmade neighborhood bakery. Semantic HTML, one shared stylesheet, local media, and JavaScript support the bakery menu, saved favorites, and contact-form validation.

## Preview

Serve the repository root over HTTP so browsers can load the JavaScript module files. From the repository root, run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` and use the navigation to visit all four pages. In Replit, start the existing **web** workflow for the preview.

## Touchstone 4 features

- **Our Baking:** Favorite and unfavorite products. The saved-bakes list and count update immediately, and favorites persist in the browser's `localStorage`.
- **Preorder & Contact:** JavaScript checks the required name and request type, validates the email format, and displays inline errors without clearing the form.
- **Demo-only form:** The form uses `action="#"`; it does not submit to a backend, save messages, or process orders.

## Files

- `index.html` — welcome page and featured loaf
- `products.html` — breads, pastries, and cakes
- `about.html` — bakery story, hours, and local audio
- `contact.html` — accessible demonstration form
- `style.css` — shared palette, layout, and responsive styles
- `index.js` — product favorites and contact-form validation
- `script.js` — compatibility re-export to `index.js`
- `images/` — original local SVG illustrations
- `media/morning-bell.wav` — short local audio placeholder
- `images/touchstone3-homepage.jpg` — desktop homepage screenshot for the assignment

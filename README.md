# Bunnie Cakes By Afsana: website

A one-page website with a cart that sends orders to WhatsApp. It is plain HTML, CSS and JavaScript, with nothing to install or build.

## View it
Double-click `index.html`.

## Put it online
Upload everything in this folder to any static host (Netlify, Cloudflare Pages, GitHub Pages, cPanel). Then set `siteUrl` in `js/config.js`, and in `index.html` change `assets/og-image.jpg` in the `og:image` line to the full address, for example `https://your-site.com/assets/og-image.jpg`. Facebook and WhatsApp link previews need the full address.

## Edit business details: `js/config.js`
WhatsApp number, email, address, social links, hours, payment, delivery charge, reviews and FAQ. Lines marked `TODO` still need information. Empty values stay hidden.

- `whatsapp`: country code and number, digits only.
- `noticeDays`: for example, `2` means customers must order at least two days ahead.
- `timeSlots`: for example, `["11am – 1pm", "4pm – 6pm"]`.

The headings and paragraphs, and the page title and search description, are in `index.html`. If the WhatsApp number changes, also update the message inside `<noscript>` in `index.html`.

## Edit the menu: `js/menu-data.js`
Change `price`, `name` or `desc` on the cake's line. Use `[650, 750]` for a range. Keep the commas and quotation marks.

Only one pound has a listed price. When a customer picks another weight, the site writes "to be confirmed" and adds no amount.

### Menu pictures
The menu is plain text with one tiny ingredient per line. Change it with `icon`, using a file name from `assets/fruit/`.

### Cake photos
The `signature`, `occasions` and `gallery` lists are in `menu-data.js`. Signature photos use `card-my-cake-400.webp` (400 × 500) and `card-my-cake-800.webp` (800 × 1000) in `assets/img/`.

Gallery photos use `my-cake-400.webp` and `my-cake-800.webp`, plus `my-cake-1200.webp` when the width listed in the gallery is 1200 or more.

## Opening animation and background fruit
Both live in `js/intro.js`. Turn the opening off with `intro: false` in `js/config.js`. Fruit sizes and kinds are random on every visit. `js/intro-cake.js` is a tiny copy of the hero cake that shows inside the juice drops; if you change the hero photo, replace it or delete that file.

## Good to know
- The customer must press Send in WhatsApp. The cart is kept until they clear it.
- The cart is stored only in the customer's browser. The site collects nothing.
- When opened by double-click, Chrome’s developer console shows font preload warnings. They are harmless and disappear once the site is hosted.
- Image and font credits: `assets/CREDITS.md` and `assets/credits.html`. The strawberry photo is CC BY 2.0, so keep the "Image credits" link in the footer.

# Nazirabegim – Uzbek Restaurant Website

A modern, responsive, accessible single-page website for **Nazirabegim**, built with
**React 18 (Vite)**, **Tailwind CSS 3** and **lucide-react** icons.

## ✨ Features

| Section | Highlights |
|---|---|
| Navbar | Fixed/sticky, transparent → solid on scroll, scroll-spy active link, hamburger menu (Esc to close, body scroll lock) |
| Hero | Full-screen photo, suzani overlay, rotating medallion, staggered fade-up, 2 CTAs |
| About | Story, image composition, feature list, animated count-up stats |
| Menu | Category tabs (All, Starters, Main Dishes, Soups, Desserts, Drinks) with `useState` + `useMemo` filtering, arrow-key tab navigation, dish cards with badge / favourite toggle / price / time / rating |
| Gallery | Bento grid + accessible lightbox (Esc, ←/→, focus trap, focus restore) |
| Reviews | Responsive carousel (1/2/3 per view), autoplay paused on hover/focus, dots, arrows, touch swipe |
| Reservation | Validation (name, phone, date not in past, 30-min notice same day, guests 1–20), inline errors with `aria-invalid`, loading state, success message |
| Contact | Address, phone, email, hours, social links, embedded Google Map (no API key) |
| Footer | Ikat border, logo, quick links, socials, hours, copyright |

Also: skip link, `prefers-reduced-motion` support, SEO meta / Open Graph / JSON-LD, one `h1` and an `h2` per section.

## 📁 Folder structure

```
Nazirabegim/
├── index.html                 # SEO meta tags, fonts, JSON-LD
├── package.json
├── vite.config.js
├── tailwind.config.js         # brand colours, fonts, ornament patterns, animations
├── postcss.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx               # React entry
    ├── App.jsx                # page layout (all sections)
    ├── index.css              # Tailwind directives + button classes
    ├── assets/
    │   ├── medallion.svg      # suzani decorative medallion
    │   └── images/            # put your own photos here
    ├── data/
    │   ├── menuData.js        # categories, dishes, price formatter
    │   ├── siteData.js        # nav links, contact, hours, socials, gallery, reviews
    │   └── images.js          # Unsplash URL helper
    ├── hooks/
    │   ├── useInView.js       # IntersectionObserver for scroll animations
    │   ├── useScrollSpy.js    # active nav link
    │   ├── useLockBodyScroll.js
    │   └── useMediaQuery.js
    └── components/
        ├── Navbar.jsx
        ├── Hero.jsx
        ├── About.jsx
        ├── Menu.jsx
        ├── MenuCard.jsx
        ├── Gallery.jsx
        ├── Lightbox.jsx
        ├── Reviews.jsx
        ├── ReservationForm.jsx
        ├── Contact.jsx
        ├── Footer.jsx
        └── ui/
            ├── Logo.jsx
            ├── Ornament.jsx       # divider + IkatBand
            ├── Reveal.jsx         # fade-in-on-scroll wrapper
            ├── SectionHeading.jsx
            ├── SmartImage.jsx     # lazy image with branded fallback
            └── StarRating.jsx
```

## 🚀 Installation & running

Requires **Node.js 18+**.

```bash
cd Nazirabegim
npm install        # install dependencies
npm run dev        # start dev server → http://localhost:5173
npm run build      # production build into /dist
npm run preview    # preview the production build
```

### Creating it from scratch (optional – equivalent setup)

```bash
npm create vite@latest nazirabegim -- --template react
cd nazirabegim
npm install lucide-react
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
# then copy the files from this repo over the generated ones
```

## 🎨 Customisation

- **Colours / fonts / patterns** – `tailwind.config.js` (`brand.*`, `suzani`, `ikat`).
- **Dishes & prices** – `src/data/menuData.js` (`CURRENCY` / `formatPrice` to change currency).
- **Contact, hours, socials, gallery, reviews** – `src/data/siteData.js`.
- **Photos** – images load from Unsplash; replace with your own files in `src/assets/images/`.
  If any image fails to load, a branded placeholder is shown automatically.
- **Reservation backend** – replace the `setTimeout` in `ReservationForm.jsx#handleSubmit`
  with a `fetch()` call to your API / Telegram bot.


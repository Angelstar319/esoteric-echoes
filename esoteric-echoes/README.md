# Esoteric Echoes

A minimal, modern, GitHub Pages–ready website for storing and sharing stories, musings, and digital art.

> **Theme:** esoteric reflection & curiosity (glassmorphism, cosmic gradients, accessible typography)

## ✨ Features
- Static HTML/CSS/JS (no build step)
- Clean navigation with mobile menu
- Category pages for **Spiritual**, **Fiction**, **Self Reflection**, **Family**
- **Digital Art** gallery with lightweight tiles
- **Share your thoughts** form (opens your email client to send to `maidment41@gmail.com`)
- Reusable header/footer injected via `assets/js/main.js`
- 404 page and `/.nojekyll` for GitHub Pages

## 📁 Structure
```
./
├─ index.html                 # Home
├─ stories/
│  ├─ index.html             # Stories landing
│  ├─ spiritual.html
│  ├─ fiction.html
│  ├─ self-reflection.html
│  └─ family.html
├─ digital-art.html
├─ share-your-thoughts.html
├─ contact.html
├─ 404.html
├─ assets/
│  ├─ css/styles.css
│  ├─ js/main.js
│  └─ images/favicon.svg     # Replace/add your art here too
└─ .nojekyll
```

## 🚀 Quick start (GitHub Pages)

1. **Create a repo** on GitHub (e.g., `esoteric-echoes`).
2. **Upload** the contents of this folder to the repo root (or push via git):

   ```bash
   git init
   git add .
   git commit -m "Initialize site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/esoteric-echoes.git
   git push -u origin main
   ```

3. In your repository, open **Settings → Pages**:
   - **Source**: select `Deploy from a branch`
   - **Branch**: `main` / `/ (root)`
   - Save. GitHub will build and publish a link like `https://<your-username>.github.io/esoteric-echoes/`.

4. Visit your site! (First publish may take a minute.)

> Tip: If you publish to a project subpath (like `/esoteric-echoes/`), links work because navigation relies on absolute paths and fallback detection in `main.js`.

## 🧩 Customize

Open `assets/js/main.js` and change:

```js
const Site = {
  title: 'Esoteric Echoes',
  email: 'maidment41@gmail.com',
  nav: [ /* ... */ ],
  social: { github: 'https://github.com/...' }
};
```

- Replace `title` with your site name.
- Update `email` if needed.
- Add real social/profile links.
- The header & footer update across all pages automatically.

### Content
- Edit the category pages in `/stories/*.html` to add/remove pieces.
- Want separate pages per story? Create `/stories/some-story.html` and link to it from the category.
- Add your art images (PNG/JPG/SVG) under `assets/images/` and replace the placeholders in `digital-art.html` with `<img src="/assets/images/your-file.jpg" alt="Description"/>`.

### Styling
- Tweak colors and effects via CSS custom properties at the top of `assets/css/styles.css`.
- The design uses glass panels, gradients, and subtle motion—feel free to simplify for ultra-minimal vibes.

## 🛟 Accessibility & performance
- Provide descriptive `alt` text for images.
- Ensure color contrast stays legible if you change the palette.
- Compress images before uploading (target ~1600px width, <400KB if possible).

## 💡 Ideas & improvements
- **Search & tags:** add a `search.js` with a small JSON index of your stories.
- **RSS feed:** generate a simple `rss.xml` so readers can subscribe.
- **Analytics (privacy-first):** use Plausible or Umami (cookie-free) if desired.
- **PWA:** add `manifest.json` and service worker for offline reading.
- **SEO:** add `sitemap.xml`, `robots.txt`, richer OpenGraph meta per page.
- **Contact form backend:** swap mailto with Formspree or Netlify Forms if you want on-site submissions.

## 🧪 Local testing
Just open `index.html` in your browser. Because paths are root-relative, you may prefer a tiny local server:

```bash
python3 -m http.server 8080
# then visit http://localhost:8080
```

## 📄 License
You are free to use, modify, and publish this template for personal projects.

— Built with intention on Feb 16, 2026

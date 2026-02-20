# Esoteric Echoes ✨🌙🔮

_A mystical, hand-forged portfolio for stories, wisdom, digital art, journal entries, and tarot readings._

Built with **pure HTML/CSS/JavaScript**, designed to be hosted on **GitHub Pages**, and edited live through a front-end **Admin Portal**.

---

## 🧬 Project Overview

Esoteric Echoes is a static, content-driven site with:

- 🌌 **Home** – Hero landing with mystical vibes and links into all sections
- 📚 **Stories** – Short and long-form narrative pieces
- 🧠 **Wisdom** – Reflections, meditations, intuitive guidance
- 🎨 **Digital Art** – Visual pieces (with optional drag–drop images)
- ✍️ **Journal** – Inner weather and personal reflections
- 🔮 **Tarot** – Interactive tarot readings (single, three-card, Celtic Cross)
- 💌 **Contact** – Visitors send messages, stored in a private admin-only inbox
- ⚙️ **Admin Portal** – Manage all the above from the browser

No frameworks. No build step. Just open `index.html` or host on GitHub Pages and it *just works*.

> **Note:** All editing is currently backed by `localStorage`, meaning it’s per-browser. For “canonical” content, you can export JSON from the Admin Portal and commit it into the repo later if you want.

---

## 📁 File Structure

```text
esoteric-echoes/
├─ index.html        # Home / portal
├─ stories.html      # Stories listing
├─ wisdom.html       # Wisdom listing
├─ art.html          # Digital art gallery
├─ journal.html      # Journal entries
├─ tarot.html        # Tarot readings
├─ contact.html      # Public contact form
├─ admin.html        # Admin portal (owner editing)
├─ styles.css        # Global theme, layout, animations, admin, tarot, etc.
└─ script.js         # All interactivity, data, admin, tarot engine
# Esoteric Echoes ✨🌙🔮

A fully-featured mystical platform for storytelling, wisdom sharing, digital art, and tarot card readings. Built as a static site with modern JavaScript, beautiful mystical design, and an integrated admin CMS.

> **Theme:** Esoteric reflection & curiosity with cosmic gradients, sacred geometry, and accessible typography

## ✨ Features

### Core Pages
- **Home** - Landing page with featured content from all sections
- **Stories** - Categorized story collection (Spiritual, Fiction, Self-Reflection, Family)
- **Wisdom** - Blog-style posts with markdown support, categories, and filtering
- **Tarot** - Interactive tarot card readings with three spread types
- **Digital Art** - Gallery of mystical artwork
- **Contact & Share** - Email contact forms and thought-sharing

### Interactive Features
- 🔮 **Tarot Card Readings**
  - Single card pull (quick insight)
  - Three-card spread (Past-Present-Future)
  - Celtic Cross (10-card comprehensive reading)
  - Card flip animations with upright/reversed meanings
  - Reading history saved in localStorage
  
- 📖 **Wisdom Posts**
  - Markdown-supported blog posts
  - Category filtering (Lunar Wisdom, Meditation, Intuition, etc.)
  - Featured posts
  - Related posts suggestions
  - Modal reading view

- 🔍 **Site-Wide Search**
  - Search across all content (wisdom, stories, tarot cards, pages)
  - Live search with highlighting
  - Keyboard shortcuts (/ to open, Esc to close)
  - Smart relevance scoring

- 🌙 **Mystical Effects**
  - Cosmic cursor trail with stardust particles
  - Parallax scrolling effects
  - Current moon phase display in footer
  - Sacred geometry background patterns
  - Aurora gradient animations
  - 3D card hover effects
  - Reduced motion support

### Admin CMS
- 🔐 **Password-Protected Admin Panel** (`/admin/`)
  - Default password: `esoteric2026`
  - Changeable password with SHA-256 hashing
  
- 📝 **Content Management**
  - Full CRUD operations for Wisdom Posts
  - Story and Artwork management interfaces
  - Rich text editor with markdown preview
  - Category management
  - Featured post toggling
  
- 💾 **GitHub Integration**
  - Save changes directly to your GitHub repository
  - Automatic commits via GitHub API
  - Personal Access Token authentication
  - Fallback to localStorage if GitHub not configured
  - Export/Import JSON data files

## 📁 Structure

```
esoteric-echoes/
├─ index.html                      # Home page
├─ wisdom.html                     # Wisdom/blog posts
├─ tarot.html                      # Tarot card readings
├─ digital-art.html                # Art gallery
├─ contact.html                    # Contact page
├─ share-your-thoughts.html        # Sharing page
├─ 404.html                        # Error page
├─ stories/                        # Story pages
│  ├─ index.html
│  ├─ spiritual.html
│  ├─ fiction.html
│  ├─ self-reflection.html
│  └─ family.html
├─ admin/                          # Admin CMS
│  ├─ index.html
│  ├─ admin.css
│  ├─ admin.js
│  └─ github-api.js
├─ assets/
│  ├─ css/
│  │  └─ styles.css               # Main styles
│  ├─ js/
│  │  ├─ main.js                  # Core navigation
│  │  ├─ mystical.js              # Visual effects
│  │  ├─ search.js                # Search functionality
│  │  ├─ tarot.js                 # Tarot readings
│  │  └─ markdown.js              # Markdown parser
│  ├─ data/                       # JSON data files
│  │  ├─ wisdom-posts.json
│  │  ├─ stories.json
│  │  ├─ tarot-cards.json
│  │  ├─ artwork.json
│  │  └─ site-config.json
│  └─ images/
│     ├─ tarot/                   # Tarot card SVGs (22 cards)
│     ├─ moon-phases/             # Moon phase icons
│     ├─ sacred-geometry.svg
│     └─ favicon.svg
└─ .nojekyll
```

## 🚀 Quick Start (GitHub Pages)

### 1. Deploy to GitHub Pages

```bash
git clone <your-repo>
cd esoteric-echoes
git add .
git commit -m "Deploy Esoteric Echoes"
git push origin main
```

### 2. Configure GitHub Pages

1. Go to **Settings → Pages**
2. Select **Deploy from a branch**
3. Choose **main** branch, **/ (root)** directory
4. Save and wait for deployment
5. Visit `https://<username>.github.io/<repo-name>/`

### 3. Access Admin Panel

1. Navigate to `/admin/` (e.g., `https://your-site.com/admin/`)
2. Login with default password: `esoteric2026`
3. **Important:** Change the password immediately in Settings!

## 🔧 Admin Panel Setup

### Configure GitHub Integration

1. **Create a Personal Access Token**
   - Go to [GitHub → Settings → Developer Settings → Personal Access Tokens](https://github.com/settings/tokens)
   - Click "Generate new token (classic)"
   - Give it a name (e.g., "Esoteric Echoes Admin")
   - Select scope: **repo** (Full control of private repositories)
   - Generate and copy the token

2. **Configure in Admin Panel**
   - Navigate to Admin → Settings
   - Enter your GitHub username in "Repository Owner"
   - Enter your repository name (e.g., "passive_income")
   - Paste your Personal Access Token
   - Click "Save Settings"
   - Click "Test Connection" to verify

3. **Now you can:**
   - Create/edit wisdom posts
   - Changes are automatically committed to GitHub
   - JSON files in `/assets/data/` are updated
   - Site content updates automatically on next deployment

### Without GitHub Integration

If you prefer not to use GitHub API:
- Changes are saved to browser localStorage
- Use "Export JSON" buttons to download data files
- Manually upload files to `/assets/data/` in your repository
- Commit and push changes normally

## 📝 Content Management

### Managing Wisdom Posts

1. Go to Admin → Wisdom Posts
2. Click "+ New Post"
3. Fill in:
   - **Title**: Post title
   - **Date**: Publication date
   - **Category**: Choose from dropdown (or add new in code)
   - **Content**: Write in Markdown
   - **Featured**: Check to feature on home page
4. Click "Save Post"
5. Post appears immediately on site (refresh wisdom.html)

### Markdown Support

The wisdom posts support basic Markdown:

```markdown
# H1 Heading
## H2 Heading
### H3 Heading

**Bold text**
*Italic text*

- Bullet list
- Item 2

1. Numbered list
2. Item 2

[Link text](https://url.com)
`inline code`

> Blockquote
```

### Managing Stories

Stories are stored in `stories.json` and displayed on category pages. Edit via Admin or directly in JSON:

```json
{
  "id": "story-id",
  "title": "Story Title",
  "category": "spiritual",
  "date": "2026-02-16",
  "content": "Story content here..."
}
```

### Managing Tarot Cards

Tarot card data is in `tarot-cards.json`. Each card includes:

```json
{
  "id": 0,
  "name": "The Fool",
  "upright": "New beginnings, innocence...",
  "reversed": "Recklessness, impulsiveness...",
  "description": "Full description...",
  "image": "/assets/images/tarot/fool.svg"
}
```

## 🎨 Customization

### Colors

Edit CSS variables in `assets/css/styles.css`:

```css
:root {
  --mystic-purple: #9d4edd;
  --cosmic-blue: #4361ee;
  --ethereal-teal: #06ffa5;
  --moon-glow: #f4f1de;
  --shadow-deep: #10002b;
}
```

### Navigation

Edit navigation links in `assets/js/main.js`:

```js
nav: [
  { href: '/', label: 'Home' },
  { href: '/wisdom.html', label: 'Wisdom' },
  // Add more...
]
```

### Site Config

Edit `assets/data/site-config.json`:

```json
{
  "siteTitle": "Esoteric Echoes",
  "email": "your-email@example.com",
  "social": {
    "github": "https://github.com/username",
    "instagram": "https://instagram.com/username"
  }
}
```

## 🔍 Search Functionality

The search system indexes:
- All wisdom posts (title + content)
- All stories (title + content)
- Tarot card names and meanings
- Static page content

**Keyboard Shortcuts:**
- Press `/` to open search
- Press `Esc` to close
- Type to search in real-time

## 🌙 Moon Phase Feature

The moon phase is automatically calculated and displayed in the footer. It shows:
- Current phase (New, Waxing Crescent, First Quarter, etc.)
- Corresponding icon
- Updates automatically based on the current date

## 🎴 Tarot Readings

### Reading Types

1. **Single Card**: Quick daily insight
2. **Three-Card Spread**: Past, Present, Future
3. **Celtic Cross**: Comprehensive 10-card reading

### Reading History

- All readings are saved to localStorage
- View past readings in the History section
- Click to view full reading details

### Card Meanings

Each card has:
- **Upright meaning**: Natural flow of energy
- **Reversed meaning**: Blocked or challenging energy
- **Description**: Full interpretation

## 🛟 Accessibility

- ARIA labels on all interactive elements
- Keyboard navigation supported
- High contrast color schemes
- Reduced motion preference respected
- Screen reader friendly
- Semantic HTML structure

## 📱 Mobile Responsive

- Fully responsive design
- Mobile-friendly navigation
- Touch-friendly tarot card interactions
- Optimized layouts for all screen sizes

## 🧪 Local Development

```bash
# Using Python
python3 -m http.server 8080

# Using Node.js
npx serve

# Then visit http://localhost:8080
```

## 🔒 Security Notes

- Admin password is hashed (SHA-256)
- GitHub token stored in localStorage (never committed)
- No server-side code (completely static)
- For production: Consider implementing proper authentication
- The client-side auth is sufficient for personal sites

## 📊 Performance

- No build step required
- Minimal dependencies (vanilla JS)
- Lazy loading for images
- Optimized animations
- CSS and JS are modular
- Fast page load times (<2s)

## 🐛 Troubleshooting

### GitHub API Not Working

1. Check token has 'repo' scope
2. Verify repository name is correct
3. Ensure you have push access to the repo
4. Check browser console for errors
5. Try "Test Connection" button

### Search Not Finding Content

1. Refresh the page to rebuild index
2. Check JSON files are valid
3. Ensure content is properly saved
4. Clear browser cache

### Tarot Cards Not Displaying

1. Check `/assets/images/tarot/` has all 22 SVG files
2. Verify image paths in `tarot-cards.json`
3. Check browser console for 404 errors

### Admin Panel Login Issues

1. Default password: `esoteric2026`
2. Clear localStorage if issues persist:
   ```js
   localStorage.clear()
   ```
3. Password is case-sensitive

## 🎯 Future Enhancements

Ideas for extending the platform:
- RSS feed for wisdom posts
- Email newsletter signup
- Astrology features
- I Ching readings
- Dream journal
- Meditation timer
- Moon calendar
- Crystal database

## 📄 License

Free to use and modify for personal projects. Please credit "Esoteric Echoes" if you share or redistribute.

## 🙏 Credits

- Tarot interpretations based on traditional Rider-Waite meanings
- Sacred geometry patterns inspired by the Flower of Life
- Moon phase calculations using astronomical formulas
- Built with love and intention ✨

---

**May your journey through the esoteric be illuminating** 🌙✨🔮

Built on Feb 16, 2026

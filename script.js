// === GLOBAL INIT ===

document.addEventListener("DOMContentLoaded", () => {
  setCurrentYear();
  initCosmicCursor();
  initSearchModal();
  initSearchShortcuts();
  initMoonPhase();
  initContentRendering();
  initTarotIfPresent();
  initAdminIfPresent();
  initContactFormIfPresent();
});

function $(selector, scope = document) { return scope.querySelector(selector); }
function $all(selector, scope = document) { return Array.from(scope.querySelectorAll(selector)); }

function setCurrentYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

// === COSMIC CURSOR ===

function initCosmicCursor() {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (mq.matches) return;
  document.addEventListener("pointermove", (e) => {
    const orb = document.createElement("div");
    orb.className = "cursor-orb";
    orb.style.left = `${e.clientX}px`;
    orb.style.top = `${e.clientY}px`;
    document.body.appendChild(orb);
    setTimeout(() => orb.remove(), 650);
  });
}

// === SEARCH ===

function initSearchModal() {
  const modal = document.querySelector(".search-modal");
  if (!modal) return;
  const openBtn = document.querySelector(".search-button");
  const closeBtn = modal.querySelector(".search-close");
  const backdrop = modal.querySelector(".search-modal-backdrop");
  const input = modal.querySelector(".search-input");
  const resultsList = modal.querySelector(".search-results-list");
  const emptyState = modal.querySelector(".search-empty");

  function open() {
    modal.setAttribute("data-open", "true");
    modal.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => input && input.focus());
  }
  function close() {
    modal.setAttribute("data-open", "false");
    modal.setAttribute("aria-hidden", "true");
    if (input) input.value = "";
    if (resultsList) resultsList.innerHTML = "";
    if (emptyState) emptyState.style.display = "block";
  }

  if (openBtn) openBtn.addEventListener("click", open);
  if (closeBtn) closeBtn.addEventListener("click", close);
  if (backdrop) backdrop.addEventListener("click", close);

  if (input && resultsList && emptyState) {
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      resultsList.innerHTML = "";
      if (!q) {
        emptyState.style.display = "block";
        return;
      }
      const index = buildSearchIndex();
      const matches = index.filter((item) =>
        item.title.toLowerCase().includes(q) ||
        (item.excerpt && item.excerpt.toLowerCase().includes(q))
      );
      emptyState.style.display = matches.length ? "none" : "block";
      matches.forEach((item) => {
        const li = document.createElement("li");
        li.className = "search-result-item";
        li.innerHTML = `<strong>${item.title}</strong> <span style="color:#9ca3af;">· ${item.type}</span>`;
        li.addEventListener("click", () => {
          window.location.href = item.url;
          close();
        });
        resultsList.appendChild(li);
      });
    });
  }

  window.__esotericSearch = { open, close };
}

function initSearchShortcuts() {
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
    if (event.key === "/") {
      event.preventDefault();
      window.__esotericSearch?.open();
    } else if (event.key === "Escape") {
      window.__esotericSearch?.close();
    }
  });
}

// === MOON PHASE ===

function initMoonPhase() {
  const el = document.getElementById("moon-phase-label");
  if (!el) return;
  const now = new Date();
  const reference = new Date("2025-01-13T00:00:00Z");
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysSince = (now - reference) / msPerDay;
  const synodicMonth = 29.53;
  let phase = daysSince % synodicMonth;
  if (phase < 0) phase += synodicMonth;

  let label = "Mystery Phase";
  let emoji = "🌑";
  if (phase < 1) { label = "New Moon"; emoji = "🌑"; }
  else if (phase < 6.4) { label = "Waxing Crescent"; emoji = "🌒"; }
  else if (phase < 8.9) { label = "First Quarter"; emoji = "🌓"; }
  else if (phase < 13.5) { label = "Waxing Gibbous"; emoji = "🌔"; }
  else if (phase < 16.6) { label = "Full Moon"; emoji = "🌕"; }
  else if (phase < 21.0) { label = "Waning Gibbous"; emoji = "🌖"; }
  else if (phase < 23.5) { label = "Last Quarter"; emoji = "🌗"; }
  else { label = "Waning Crescent"; emoji = "🌘"; }

  el.textContent = `${emoji} ${label}`;
}

// === CONTENT STORAGE ===

const STORAGE_KEYS = {
  stories: "ee_stories",
  wisdom: "ee_wisdom",
  art: "ee_art",
  journal: "ee_journal",
  contacts: "ee_contacts",
  adminFlag: "ee_is_admin"
};

const DEFAULT_STORIES = [
  {
    id: "story-sky-remembers",
    title: "The Sky Remembers",
    category: "Spiritual · Family",
    tags: ["spiritual", "family"],
    excerpt: "My grandmother used to say the sky keeps every story ever whispered to it...",
    body: ""
  },
  {
    id: "story-quiet-doors",
    title: "House of Quiet Doors",
    category: "Fiction · Self-Reflection",
    tags: ["fiction", "self-reflection"],
    excerpt: "In a house where every door opened to a different version of myself...",
    body: ""
  },
  {
    id: "story-kitchen-stars",
    title: "Stars on the Kitchen Ceiling",
    category: "Family",
    tags: ["family"],
    excerpt: "We painted constellations between the cracks in the plaster, mapping a universe we could call home...",
    body: ""
  }
];

const DEFAULT_WISDOM = [
  {
    id: "wisdom-lunar-silence",
    title: "Listening to Lunar Silence",
    category: "Lunar Wisdom",
    tags: ["moon", "reflection"],
    excerpt: "On nights when the moon is thin, silence speaks the loudest...",
    body: ""
  },
  {
    id: "wisdom-breath-thoughts",
    title: "Breathing Between Thoughts",
    category: "Meditation",
    tags: ["meditation", "mindfulness"],
    excerpt: "You are not the storm of your thoughts, but the sky holding them...",
    body: ""
  }
];

const DEFAULT_ART = [
  {
    id: "art-inner-eye",
    title: "Aurora of the Inner Eye",
    caption: "Where intuition shimmers at the edge of waking.",
    variant: 1,
    imageData: null
  },
  {
    id: "art-lunar-threshold",
    title: "Lunar Threshold",
    caption: "A doorway carved in moonlight and memory.",
    variant: 2,
    imageData: null
  },
  {
    id: "art-quiet-waters",
    title: "Tarot of Quiet Waters",
    caption: "Reflections that speak in ripples instead of words.",
    variant: 3,
    imageData: null
  }
];

const DEFAULT_JOURNAL = [
  {
    id: "journal-soft-morning",
    title: "Soft Morning",
    mood: "Gentle",
    excerpt: "Today arrived like steam on the window: slow, quiet, and kind.",
    body: ""
  },
  {
    id: "journal-lantern-heart",
    title: "Lantern in the Heart",
    mood: "Reflective",
    excerpt: "Some days courage is just keeping the smallest light lit.",
    body: ""
  }
];

function loadCollection(key, defaults) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaults.slice();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaults.slice();
    return parsed;
  } catch {
    return defaults.slice();
  }
}

function saveCollection(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch { /* ignore */ }
}

const getStories  = () => loadCollection(STORAGE_KEYS.stories, DEFAULT_STORIES);
const saveStories = (v) => saveCollection(STORAGE_KEYS.stories, v);

const getWisdom   = () => loadCollection(STORAGE_KEYS.wisdom, DEFAULT_WISDOM);
const saveWisdom  = (v) => saveCollection(STORAGE_KEYS.wisdom, v);

const getArt      = () => loadCollection(STORAGE_KEYS.art, DEFAULT_ART);
const saveArt     = (v) => saveCollection(STORAGE_KEYS.art, v);

const getJournal  = () => loadCollection(STORAGE_KEYS.journal, DEFAULT_JOURNAL);
const saveJournal = (v) => saveCollection(STORAGE_KEYS.journal, v);

function getContacts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.contacts);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function saveContacts(arr) {
  saveCollection(STORAGE_KEYS.contacts, arr);
}

// === CONTENT RENDERING ===

function initContentRendering() {
  const page = document.body.getAttribute("data-page");
  if (page === "home") return;
  if (page === "stories") renderStoriesList();
  if (page === "wisdom")  renderWisdomList();
  if (page === "art")     renderArtGrid();
  if (page === "journal") renderJournalList();
}

function renderStoriesList() {
  const container = document.getElementById("stories-list");
  if (!container) return;
  const stories = getStories();
  container.innerHTML = "";
  stories.forEach((story) => {
    const card = document.createElement("article");
    card.className = "mystic-card";
    card.innerHTML = `
      <h3>${story.title}</h3>
      <p class="card-tag">${story.category || "Story"}</p>
      <p class="card-body">${story.excerpt || ""}</p>
    `;
    container.appendChild(card);
  });
}

function renderWisdomList() {
  const container = document.getElementById("wisdom-list");
  if (!container) return;
  const items = getWisdom();
  container.innerHTML = "";
  items.forEach((w) => {
    const card = document.createElement("article");
    card.className = "mystic-card";
    card.innerHTML = `
      <h3>${w.title}</h3>
      <p class="card-tag">${w.category || "Wisdom"}</p>
      <p class="card-body">${w.excerpt || ""}</p>
    `;
    container.appendChild(card);
  });
}

function renderArtGrid() {
  const container = document.getElementById("art-grid");
  if (!container) return;
  const items = getArt();
  container.innerHTML = "";
  items.forEach((piece) => {
    const fig = document.createElement("figure");
    fig.className = "art-tile";
    const variant = piece.variant || 1;
    const thumb = document.createElement("div");
    thumb.className = `art-thumb art-thumb-${variant}`;
    if (piece.imageData) {
      thumb.style.backgroundImage = `url(${piece.imageData})`;
      thumb.style.backgroundSize = "cover";
    }
    const cap = document.createElement("figcaption");
    cap.textContent = piece.title;
    const sub = document.createElement("div");
    sub.style.fontSize = "0.78rem";
    sub.style.color = "#9ca3af";
    sub.style.marginTop = "0.15rem";
    sub.textContent = piece.caption || "";
    fig.appendChild(thumb);
    fig.appendChild(cap);
    fig.appendChild(sub);
    container.appendChild(fig);
  });
}

function renderJournalList() {
  const container = document.getElementById("journal-list");
  if (!container) return;
  const entries = getJournal();
  container.innerHTML = "";
  entries.forEach((entry) => {
    const card = document.createElement("article");
    card.className = "mystic-card";
    card.innerHTML = `
      <h3>${entry.title}</h3>
      <p class="card-tag">${entry.mood || "Journal"}</p>
      <p class="card-body">${entry.excerpt || ""}</p>
    `;
    container.appendChild(card);
  });
}

// === SEARCH INDEX ===

function buildSearchIndex() {
  const stories = getStories();
  const wisdom  = getWisdom();
  const art     = getArt();
  const journal = getJournal();
  const index = [];

  stories.forEach((s) => index.push({
    id: s.id, type: "Story", title: s.title, excerpt: s.excerpt, url: "stories.html"
  }));
  wisdom.forEach((w) => index.push({
    id: w.id, type: "Wisdom", title: w.title, excerpt: w.excerpt, url: "wisdom.html"
  }));
  art.forEach((a) => index.push({
    id: a.id, type: "Art", title: a.title, excerpt: a.caption, url: "art.html"
  }));
  journal.forEach((j) => index.push({
    id: j.id, type: "Journal", title: j.title, excerpt: j.excerpt, url: "journal.html"
  }));

  index.push({
    id: "tarot", type: "Tarot",
    title: "Tarot Readings", excerpt: "Spreads and card meanings", url: "tarot.html"
  });

  return index;
}

// === ADMIN PORTAL (HASHED PASSPHRASE) ===

// SHA-256("wicked-wisdom")
const ADMIN_PASSPHRASE_HASH = "9a13f6f72c5d78a7ea85204f8d2755b91ae0e2cd71e5eba61a3b4ce691f4e0a6";

async function sha256Hex(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

function initAdminIfPresent() {
  const page = document.body.getAttribute("data-page");
  if (page !== "admin") return;

  const loginSection = document.getElementById("admin-login-section");
  const panelsSection = document.getElementById("admin-panels");
  const loginForm = document.getElementById("admin-login-form");
  const passwordInput = document.getElementById("admin-password");
  const statusEl = document.getElementById("admin-login-status");
  const logoutBtn = document.getElementById("admin-logout-btn");

  const alreadyAdmin = localStorage.getItem(STORAGE_KEYS.adminFlag) === "true";

  function showPanels() {
    if (loginSection) loginSection.hidden = true;
    if (panelsSection) panelsSection.hidden = false;
    renderAdminLists();
    wireAdminForms();
    initAdminDragAndDrop();
    renderAdminContacts();
  }

  function showLogin() {
    if (loginSection) loginSection.hidden = false;
    if (panelsSection) panelsSection.hidden = true;
  }

  if (alreadyAdmin) showPanels(); else showLogin();

  if (loginForm && passwordInput) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const value = passwordInput.value.trim();
      const hash = await sha256Hex(value);
      if (hash === ADMIN_PASSPHRASE_HASH) {
        localStorage.setItem(STORAGE_KEYS.adminFlag, "true");
        if (statusEl) statusEl.textContent = "Welcome, admin.";
        showPanels();
      } else {
        if (statusEl) statusEl.textContent = "Incorrect passphrase.";
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.adminFlag);
      showLogin();
    });
  }

  const exportBtn = document.getElementById("admin-export-btn");
  const exportOutput = document.getElementById("admin-export-output");
  const importInput = document.getElementById("admin-import-input");

  if (exportBtn && exportOutput) {
    exportBtn.addEventListener("click", () => {
      const payload = {
        stories: getStories(),
        wisdom: getWisdom(),
        art: getArt(),
        journal: getJournal(),
        contacts: getContacts()
      };
      exportOutput.value = JSON.stringify(payload, null, 2);
    });
  }

  if (importInput) {
    importInput.addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          if (parsed.stories)  saveStories(parsed.stories);
          if (parsed.wisdom)   saveWisdom(parsed.wisdom);
          if (parsed.art)      saveArt(parsed.art);
          if (parsed.journal)  saveJournal(parsed.journal);
          if (parsed.contacts) saveContacts(parsed.contacts);
          renderAdminLists();
          renderAdminContacts();
          alert("Content imported.");
        } catch {
          alert("Could not parse JSON.");
        }
      };
      reader.readAsText(file);
    });
  }

  const contactsExportTxt = document.getElementById("admin-contacts-export-txt");
  if (contactsExportTxt) {
    contactsExportTxt.addEventListener("click", () => {
      const contacts = getContacts();
      let text = "Esoteric Echoes – Contact Messages\n\n";
      contacts.forEach((c) => {
        text += `----\nDate: ${new Date(c.timestamp).toLocaleString()}\nName: ${c.name}\nEmail: ${c.email}\nTopic: ${c.topic}\nMessage:\n${c.message}\n\n`;
      });
      downloadTextFile(`esoteric-echoes-contacts-${Date.now()}.txt`, text);
    });
  }
}

function renderAdminLists() {
  renderAdminCollectionList("admin-stories-list", getStories(), "story");
  renderAdminCollectionList("admin-wisdom-list", getWisdom(), "wisdom");
  renderAdminCollectionList("admin-art-list", getArt(), "art");
  renderAdminCollectionList("admin-journal-list", getJournal(), "journal");
}

function renderAdminCollectionList(listId, items, type) {
  const listEl = document.getElementById(listId);
  if (!listEl) return;
  listEl.innerHTML = "";
  if (!items.length) {
    const li = document.createElement("li");
    li.textContent = "No entries yet.";
    li.style.fontSize = "0.8rem";
    li.style.color = "#9ca3af";
    listEl.appendChild(li);
    return;
  }
  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "admin-list-item";
    const main = document.createElement("div");
    main.className = "admin-list-item-main";
    const titleEl = document.createElement("p");
    titleEl.className = "admin-list-title";
    titleEl.textContent = item.title;
    const metaEl = document.createElement("p");
    metaEl.className = "admin-list-meta";
    if (type === "story")   metaEl.textContent = item.category || "Story";
    if (type === "wisdom")  metaEl.textContent = item.category || "Wisdom";
    if (type === "art")     metaEl.textContent = item.caption || "Art";
    if (type === "journal") metaEl.textContent = item.mood || "Journal";
    main.appendChild(titleEl);
    main.appendChild(metaEl);
    const actions = document.createElement("div");
    actions.className = "admin-list-actions";
    const editBtn = document.createElement("button");
    editBtn.className = "admin-list-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => adminEditItem(type, item.id));
    const delBtn = document.createElement("button");
    delBtn.className = "admin-list-btn";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => adminDeleteItem(type, item.id));
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    li.appendChild(main);
    li.appendChild(actions);
    listEl.appendChild(li);
  });
}

function wireAdminForms() {
  // Stories
  const storyForm = document.getElementById("admin-stories-add-form");
  if (storyForm) {
    storyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title     = document.getElementById("admin-story-title").value.trim();
      const category  = document.getElementById("admin-story-category").value.trim();
      const tagsRaw   = document.getElementById("admin-story-tags").value.trim();
      const excerpt   = document.getElementById("admin-story-excerpt").value.trim();
      const body      = document.getElementById("admin-story-body").value.trim();
      if (!title) return;
      const stories = getStories();
      const entry = {
        id: `story-${Date.now()}`,
        title,
        category,
        tags: tagsRaw ? tagsRaw.split(",").map(t => t.trim()).filter(Boolean) : [],
        excerpt: excerpt || body.slice(0, 200),
        body
      };
      stories.push(entry);
      saveStories(stories);
      renderStoriesList();
      renderAdminLists();
      triggerEntryDownload("story", entry);
      storyForm.reset();
    });
  }

  // Wisdom
  const wisdomForm = document.getElementById("admin-wisdom-add-form");
  if (wisdomForm) {
    wisdomForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title    = document.getElementById("admin-wisdom-title").value.trim();
      const category = document.getElementById("admin-wisdom-category").value.trim();
      const tagsRaw  = document.getElementById("admin-wisdom-tags").value.trim();
      const excerpt  = document.getElementById("admin-wisdom-excerpt").value.trim();
      const body     = document.getElementById("admin-wisdom-body").value.trim();
      if (!title) return;
      const items = getWisdom();
      const entry = {
        id: `wisdom-${Date.now()}`,
        title,
        category,
        tags: tagsRaw ? tagsRaw.split(",").map(t => t.trim()).filter(Boolean) : [],
        excerpt: excerpt || body.slice(0, 200),
        body
      };
      items.push(entry);
      saveWisdom(items);
      renderWisdomList();
      renderAdminLists();
      triggerEntryDownload("wisdom", entry);
      wisdomForm.reset();
    });
  }

  // Art
  const artForm = document.getElementById("admin-art-add-form");
  if (artForm) {
    artForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title   = document.getElementById("admin-art-title").value.trim();
      const caption = document.getElementById("admin-art-caption").value.trim();
      const variant = parseInt(document.getElementById("admin-art-variant").value, 10) || 1;
      if (!title) return;
      const items = getArt();
      const entry = {
        id: `art-${Date.now()}`,
        title,
        caption,
        variant,
        imageData: null
      };
      items.push(entry);
      saveArt(items);
      renderArtGrid();
      renderAdminLists();
      triggerEntryDownload("art", entry);
      artForm.reset();
    });
  }

  // Journal
  const journalForm = document.getElementById("admin-journal-add-form");
  if (journalForm) {
    journalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title   = document.getElementById("admin-journal-title").value.trim();
      const mood    = document.getElementById("admin-journal-mood").value.trim();
      const excerpt = document.getElementById("admin-journal-excerpt").value.trim();
      const body    = document.getElementById("admin-journal-body").value.trim();
      if (!title) return;
      const entries = getJournal();
      const entry = {
        id: `journal-${Date.now()}`,
        title,
        mood,
        excerpt: excerpt || body.slice(0, 200),
        body
      };
      entries.push(entry);
      saveJournal(entries);
      renderJournalList();
      renderAdminLists();
      triggerEntryDownload("journal", entry);
      journalForm.reset();
    });
  }
}

function adminEditItem(type, id) {
  if (type === "story") {
    const stories = getStories();
    const item = stories.find(s => s.id === id);
    if (!item) return;
    const title    = prompt("Edit title", item.title);
    if (title === null) return;
    const category = prompt("Edit category", item.category || "");
    if (category === null) return;
    const excerpt  = prompt("Edit excerpt", item.excerpt || "");
    if (excerpt === null) return;
    item.title    = title.trim();
    item.category = category.trim();
    item.excerpt  = excerpt.trim();
    saveStories(stories);
    renderStoriesList();
  } else if (type === "wisdom") {
    const items = getWisdom();
    const item = items.find(w => w.id === id);
    if (!item) return;
    const title    = prompt("Edit title", item.title);
    if (title === null) return;
    const category = prompt("Edit category", item.category || "");
    if (category === null) return;
    const excerpt  = prompt("Edit excerpt", item.excerpt || "");
    if (excerpt === null) return;
    item.title    = title.trim();
    item.category = category.trim();
    item.excerpt  = excerpt.trim();
    saveWisdom(items);
    renderWisdomList();
  } else if (type === "art") {
    const items = getArt();
    const item = items.find(a => a.id === id);
    if (!item) return;
    const title      = prompt("Edit title", item.title);
    if (title === null) return;
    const caption    = prompt("Edit caption", item.caption || "");
    if (caption === null) return;
    const variantRaw = prompt("Variant (1,2,3)", String(item.variant || 1));
    if (variantRaw === null) return;
    const v = parseInt(variantRaw, 10);
    item.title   = title.trim();
    item.caption = caption.trim();
    item.variant = v >= 1 && v <= 3 ? v : 1;
    saveArt(items);
    renderArtGrid();
  } else if (type === "journal") {
    const entries = getJournal();
    const item = entries.find(j => j.id === id);
    if (!item) return;
    const title   = prompt("Edit title", item.title);
    if (title === null) return;
    const mood    = prompt("Edit mood", item.mood || "");
    if (mood === null) return;
    const excerpt = prompt("Edit excerpt", item.excerpt || "");
    if (excerpt === null) return;
    item.title   = title.trim();
    item.mood    = mood.trim();
    item.excerpt = excerpt.trim();
    saveJournal(entries);
    renderJournalList();
  }
  renderAdminLists();
}

function adminDeleteItem(type, id) {
  if (!confirm("Delete this item?")) return;
  if (type === "story") {
    const stories = getStories().filter(s => s.id !== id);
    saveStories(stories);
    renderStoriesList();
  } else if (type === "wisdom") {
    const items = getWisdom().filter(w => w.id !== id);
    saveWisdom(items);
    renderWisdomList();
  } else if (type === "art") {
    const items = getArt().filter(a => a.id !== id);
    saveArt(items);
    renderArtGrid();
  } else if (type === "journal") {
    const entries = getJournal().filter(j => j.id !== id);
    saveJournal(entries);
    renderJournalList();
  }
  renderAdminLists();
}

// === DRAG & DROP ===

function initAdminDragAndDrop() {
  const zones = $all(".admin-drop-zone");
  zones.forEach((zone) => {
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("dragover");
    });
    zone.addEventListener("dragleave", () => {
      zone.classList.remove("dragover");
    });
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("dragover");
      const files = Array.from(e.dataTransfer.files || []);
      const type = zone.getAttribute("data-drop-type");
      if (!files.length || !type) return;
      if (type === "art") {
        files.forEach(file => handleArtImageDrop(file));
      } else {
        files.forEach(file => handleTextDrop(file, type));
      }
    });
  });
}

function handleTextDrop(file, type) {
  if (!file.name.toLowerCase().endsWith(".txt")) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = String(e.target.result || "");
    const title = file.name.replace(/\.txt$/i, "");
    const excerpt = text.slice(0, 200).replace(/\s+/g, " ");
    if (type === "story") {
      const stories = getStories();
      const entry = { id: `story-${Date.now()}`, title, category: "", tags: [], excerpt, body: text };
      stories.push(entry);
      saveStories(stories);
      renderStoriesList();
      renderAdminLists();
      triggerEntryDownload("story", entry);
    } else if (type === "wisdom") {
      const items = getWisdom();
      const entry = { id: `wisdom-${Date.now()}`, title, category: "", tags: [], excerpt, body: text };
      items.push(entry);
      saveWisdom(items);
      renderWisdomList();
      renderAdminLists();
      triggerEntryDownload("wisdom", entry);
    } else if (type === "journal") {
      const entries = getJournal();
      const entry = { id: `journal-${Date.now()}`, title, mood: "", excerpt, body: text };
      entries.push(entry);
      saveJournal(entries);
      renderJournalList();
      renderAdminLists();
      triggerEntryDownload("journal", entry);
    }
  };
  reader.readAsText(file);
}

function handleArtImageDrop(file) {
  if (!file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target.result;
    const items = getArt();
    const entry = {
      id: `art-${Date.now()}`,
      title: file.name,
      caption: "",
      variant: 1,
      imageData: dataUrl
    };
    items.push(entry);
    saveArt(items);
    renderArtGrid();
    renderAdminLists();
    triggerEntryDownload("art", entry);
  };
  reader.readAsDataURL(file);
}

// === TEXT FILE DOWNLOAD ===

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function triggerEntryDownload(type, entry) {
  let text = `Type: ${type}\nTitle: ${entry.title}\n`;
  if (type === "story" || type === "wisdom") {
    text += `Category: ${entry.category || ""}\nTags: ${(entry.tags || []).join(", ")}\n`;
  }
  if (type === "journal") {
    text += `Mood: ${entry.mood || ""}\n`;
  }
  if (type === "art") {
    text += `Caption: ${entry.caption || ""}\nVariant: ${entry.variant}\n`;
  }
  text += `\nExcerpt:\n${entry.excerpt || ""}\n\nBody:\n${entry.body || ""}\n`;
  const safeType = type.replace(/[^a-z0-9_-]/gi, "-");
  downloadTextFile(`esoteric-echoes-${safeType}-${Date.now()}.txt`, text);
}

// === CONTACT FORM (local inbox, admin-only) ===

function initContactFormIfPresent() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const statusEl = document.getElementById("contact-status");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const topic = String(data.get("topic") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name || !email || !message) {
      if (statusEl) statusEl.textContent = "Please fill in all required fields.";
      return;
    }
    const contacts = getContacts();
    contacts.push({
      id: `contact-${Date.now()}`,
      timestamp: new Date().toISOString(),
      name, email, topic, message
    });
    saveContacts(contacts);
    form.reset();
    if (statusEl) statusEl.textContent = "Thank you. Your echo has been received.";
  });
}

function renderAdminContacts() {
  const listEl = document.getElementById("admin-contacts-list");
  if (!listEl) return;
  const contacts = getContacts();
  listEl.innerHTML = "";
  if (!contacts.length) {
    const li = document.createElement("li");
    li.textContent = "No contact messages yet.";
    li.style.fontSize = "0.8rem";
    li.style.color = "#9ca3af";
    listEl.appendChild(li);
    return;
  }
  contacts.slice().reverse().forEach((c) => {
    const li = document.createElement("li");
    li.className = "admin-list-item";
    const main = document.createElement("div");
    main.className = "admin-list-item-main";
    const titleEl = document.createElement("p");
    titleEl.className = "admin-list-title";
    titleEl.textContent = `${c.name} · ${c.email}`;
    const metaEl = document.createElement("p");
    metaEl.className = "admin-list-meta";
    metaEl.textContent = `${new Date(c.timestamp).toLocaleString()} · ${c.topic}`;
    const msgEl = document.createElement("p");
    msgEl.className = "admin-list-meta";
    msgEl.textContent = c.message;
    main.appendChild(titleEl);
    main.appendChild(metaEl);
    main.appendChild(msgEl);
    li.appendChild(main);
    listEl.appendChild(li);
  });
}

// === TAROT ENGINE ===

const TAROT_SPREADS = {
  single: {
    id: "single",
    label: "Single Card – Quick Insight",
    positions: [
      { id: "insight", label: "Insight", description: "A quick glimpse into your current energy." }
    ]
  },
  three: {
    id: "three",
    label: "Three Card – Past · Present · Future",
    positions: [
      { id: "past",    label: "Past",    description: "Influences fading or completing." },
      { id: "present", label: "Present", description: "What surrounds you now." },
      { id: "future",  label: "Future",  description: "Where this path may be leading." }
    ]
  },
  celticCross: {
    id: "celticCross",
    label: "Celtic Cross – Deep Dive (10 Cards)",
    positions: [
      { id: "present",     label: "1 · Present",       description: "The heart of the matter; your current situation." },
      { id: "challenge",   label: "2 · Challenge",     description: "Crossing energy; what hinders or refines the path." },
      { id: "subconscious",label: "3 · Subconscious",  description: "Root of the issue; hidden or deeper drives." },
      { id: "recentPast",  label: "4 · Recent Past",   description: "Events or energy that are fading, but still relevant." },
      { id: "conscious",   label: "5 · Conscious",     description: "What you’re aware of; your focus or goal." },
      { id: "nearFuture",  label: "6 · Near Future",   description: "Emerging energy; what’s approaching soon." },
      { id: "self",        label: "7 · Self",          description: "How you see yourself within this situation." },
      { id: "environment", label: "8 · Environment",   description: "External influences, people, or context." },
      { id: "hopesFears",  label: "9 · Hopes & Fears", description: "What you yearn for and what you fear around it." },
      { id: "outcome",     label: "10 · Outcome",      description: "Likely trajectory if the current energy continues." }
    ]
  }
};

// === FULL 78-CARD TAROT DECK ===
// (Already included fully above in the analysis; kept identical here.)

const TAROT_DECK = [
  // Major Arcana
  { id: "the-fool", name: "The Fool", arcana: "Major", suit: null, number: 0,
    keywords: { upright: ["beginnings", "innocence", "free spirit"], reversed: ["hesitation", "recklessness", "naivety"] },
    meanings: { upright: "A leap into the unknown invites wonder and growth.", reversed: "Rushing in or holding back from fear both cloud the path." }
  },
  { id: "the-magician", name: "The Magician", arcana: "Major", suit: null, number: 1,
    keywords: { upright: ["willpower", "manifestation", "resourcefulness"], reversed: ["manipulation", "scattered energy", "untapped potential"] },
    meanings: { upright: "Your tools and talent are enough; shape this moment intentionally.", reversed: "Your energy is present but unfocused; align intention before acting." }
  },
  { id: "the-high-priestess", name: "The High Priestess", arcana: "Major", suit: null, number: 2,
    keywords: { upright: ["intuition", "mystery", "inner knowing"], reversed: ["ignored intuition", "secrets", "disconnection"] },
    meanings: { upright: "Quiet listening reveals what logic alone cannot.", reversed: "You sense the truth, but noise or doubt drowns it out." }
  },
  { id: "the-empress", name: "The Empress", arcana: "Major", suit: null, number: 3,
    keywords: { upright: ["nurturing", "abundance", "creativity"], reversed: ["overgiving", "drain", "creative block"] },
    meanings: { upright: "Care, beauty, and softness help what you love to bloom.", reversed: "You pour out for others; your own roots need tending too." }
  },
  { id: "the-emperor", name: "The Emperor", arcana: "Major", suit: null, number: 4,
    keywords: { upright: ["structure", "authority", "stability"], reversed: ["rigidity", "control", "imbalance of power"] },
    meanings: { upright: "Clear structure and steady presence create safety.", reversed: "Control without care hardens into walls, not foundations." }
  },
  { id: "the-hierophant", name: "The Hierophant", arcana: "Major", suit: null, number: 5,
    keywords: { upright: ["tradition", "teaching", "spiritual guidance"], reversed: ["rebellion", "stagnant systems", "misalignment"] },
    meanings: { upright: "Wisdom rests in shared rituals and trusted teachers.", reversed: "Inherited rules may no longer match your living truth." }
  },
  { id: "the-lovers", name: "The Lovers", arcana: "Major", suit: null, number: 6,
    keywords: { upright: ["connection", "choice", "alignment"], reversed: ["misalignment", "disharmony", "uncertain choices"] },
    meanings: { upright: "Heart, mind, and path seek to move in the same direction.", reversed: "A choice asks whether you abandon yourself or honor it." }
  },
  { id: "the-chariot", name: "The Chariot", arcana: "Major", suit: null, number: 7,
    keywords: { upright: ["determination", "momentum", "victory"], reversed: ["drift", "forcefulness", "lack of direction"] },
    meanings: { upright: "Focused will turns movement into meaningful progress.", reversed: "Without inner alignment, speed only amplifies confusion." }
  },
  { id: "strength", name: "Strength", arcana: "Major", suit: null, number: 8,
    keywords: { upright: ["gentle power", "courage", "compassion"], reversed: ["self-doubt", "raw anger", "fragile confidence"] },
    meanings: { upright: "Soft, steady courage outlasts brute force.", reversed: "Fear of your own power makes it harder to hold it kindly." }
  },
  { id: "the-hermit", name: "The Hermit", arcana: "Major", suit: null, number: 9,
    keywords: { upright: ["solitude", "inner search", "wisdom"], reversed: ["isolation", "withdrawal", "disconnection"] },
    meanings: { upright: "Stepping back from the noise helps your inner lantern glow.", reversed: "Retreat can heal—unless it becomes a permanent hiding place." }
  },
  { id: "wheel-of-fortune", name: "Wheel of Fortune", arcana: "Major", suit: null, number: 10,
    keywords: { upright: ["cycles", "change", "fate"], reversed: ["resistance", "clinging", "unwanted shifts"] },
    meanings: { upright: "Life turns; accepting change opens new doors.", reversed: "Holding too tightly to what was intensifies the turn." }
  },
  { id: "justice", name: "Justice", arcana: "Major", suit: null, number: 11,
    keywords: { upright: ["truth", "balance", "accountability"], reversed: ["avoidance", "bias", "imbalance"] },
    meanings: { upright: "Clarity and fairness arise when you face the whole story.", reversed: "Avoiding accountability keeps the scales from settling." }
  },
  { id: "the-hanged-man", name: "The Hanged Man", arcana: "Major", suit: null, number: 12,
    keywords: { upright: ["surrender", "new perspective", "pause"], reversed: ["stagnation", "fear of letting go", "limbo"] },
    meanings: { upright: "Releasing control reveals angles you could not see before.", reversed: "You feel stuck between holding on and truly surrendering." }
  },
  { id: "death", name: "Death", arcana: "Major", suit: null, number: 13,
    keywords: { upright: ["transformation", "endings", "rebirth"], reversed: ["resistance to change", "clinging", "slow decay"] },
    meanings: { upright: "One chapter closes so another can genuinely begin.", reversed: "Refusing an ending makes the transition heavier, not safer." }
  },
  { id: "temperance", name: "Temperance", arcana: "Major", suit: null, number: 14,
    keywords: { upright: ["balance", "patience", "alchemy"], reversed: ["excess", "imbalance", "impatience"] },
    meanings: { upright: "Gentle blending creates a path between extremes.", reversed: "Grasping for quick relief disturbs a needed equilibrium." }
  },
  { id: "the-devil", name: "The Devil", arcana: "Major", suit: null, number: 15,
    keywords: { upright: ["attachment", "temptation", "shadow"], reversed: ["release", "awareness", "loosening bonds"] },
    meanings: { upright: "Habits and desires can comfort or quietly control you.", reversed: "Naming the chain is the first step in slipping from it." }
  },
  { id: "the-tower", name: "The Tower", arcana: "Major", suit: null, number: 16,
    keywords: { upright: ["sudden change", "revelation", "upheaval"], reversed: ["aftershock", "avoiding collapse", "resisting truth"] },
    meanings: { upright: "Old structures crack so you can rebuild on truer ground.", reversed: "Clinging to the crumbling makes the fall feel longer." }
  },
  { id: "the-star", name: "The Star", arcana: "Major", suit: null, number: 17,
    keywords: { upright: ["hope", "healing", "guidance"], reversed: ["doubt", "weariness", "dimmed faith"] },
    meanings: { upright: "Even after ruins, quiet hope begins to glow again.", reversed: "Exhaustion makes light seem distant, but not gone." }
  },
  { id: "the-moon", name: "The Moon", arcana: "Major", suit: null, number: 18,
    keywords: { upright: ["intuition", "dreams", "uncertainty"], reversed: ["confusion lifting", "fear", "misperception"] },
    meanings: { upright: "Feelings swirl; your inner tides speak in symbols and hunches.", reversed: "What once felt nebulous slowly sharpens into shape." }
  },
  { id: "the-sun", name: "The Sun", arcana: "Major", suit: null, number: 19,
    keywords: { upright: ["vitality", "joy", "clarity"], reversed: ["temporary cloud", "doubt", "burnout"] },
    meanings: { upright: "Warmth, visibility, and simple joy are available now.", reversed: "The light is present, but fatigue or doubt dims your view." }
  },
  { id: "judgement", name: "Judgement", arcana: "Major", suit: null, number: 20,
    keywords: { upright: ["awakening", "assessment", "calling"], reversed: ["self-criticism", "avoiding a call", "stalling"] },
    meanings: { upright: "You are invited to rise to a truer version of yourself.", reversed: "Old stories about your worth keep you from answering the call." }
  },
  { id: "the-world", name: "The World", arcana: "Major", suit: null, number: 21,
    keywords: { upright: ["completion", "integration", "wholeness"], reversed: ["loose ends", "delayed closure", "almost there"] },
    meanings: { upright: "A cycle comes full circle; you stand in hard-earned wholeness.", reversed: "Something small remains unfinished before you can fully close this chapter." }
  },

  // Wands
  { id: "ace-of-wands", name: "Ace of Wands", arcana: "Minor", suit: "Wands", number: 1,
    keywords: { upright: ["spark", "inspiration", "new energy"], reversed: ["false start", "delay", "unclear desire"] },
    meanings: { upright: "A fresh creative or passionate spark flickers to life.", reversed: "The desire is there, but timing or clarity is not yet aligned." }
  },
  { id: "two-of-wands", name: "Two of Wands", arcana: "Minor", suit: "Wands", number: 2,
    keywords: { upright: ["planning", "possibility", "vision"], reversed: ["playing small", "fear of expansion", "indecision"] },
    meanings: { upright: "You are weighing options and glimpsing a wider horizon.", reversed: "Comfort zones tug against your urge to explore further." }
  },
  { id: "three-of-wands", name: "Three of Wands", arcana: "Minor", suit: "Wands", number: 3,
    keywords: { upright: ["expansion", "momentum", "foresight"], reversed: ["frustration", "delayed ships", "limited view"] },
    meanings: { upright: "Efforts are launching; keep your gaze on the long arc.", reversed: "Results feel slow; adjusting your strategy may help." }
  },
  { id: "four-of-wands", name: "Four of Wands", arcana: "Minor", suit: "Wands", number: 4,
    keywords: { upright: ["celebration", "home", "milestone"], reversed: ["discomfort at home", "unacknowledged wins", "instability"] },
    meanings: { upright: "Pause to honor the stability and joy you’ve created.", reversed: "Belonging feels shaky; small rituals can ground you." }
  },
  { id: "five-of-wands", name: "Five of Wands", arcana: "Minor", suit: "Wands", number: 5,
    keywords: { upright: ["conflict", "competition", "tension"], reversed: ["avoidance", "inner conflict", "exhaustion from drama"] },
    meanings: { upright: "Differing desires clash; this friction can reveal what matters.", reversed: "You’re tired of the fight, inside or out, and crave peace." }
  },
  { id: "six-of-wands", name: "Six of Wands", arcana: "Minor", suit: "Wands", number: 6,
    keywords: { upright: ["recognition", "victory", "confidence"], reversed: ["self-doubt", "unseen efforts", "ego worries"] },
    meanings: { upright: "Your progress deserves to be seen and celebrated.", reversed: "Fear of how you’re perceived dims your enjoyment of success." }
  },
  { id: "seven-of-wands", name: "Seven of Wands", arcana: "Minor", suit: "Wands", number: 7,
    keywords: { upright: ["defense", "standing ground", "boundaries"], reversed: ["overwhelm", "burnout", "giving up"] },
    meanings: { upright: "Holding your position requires courage and clear boundaries.", reversed: "Constant defense is draining; choose your battles with care." }
  },
  { id: "eight-of-wands", name: "Eight of Wands", arcana: "Minor", suit: "Wands", number: 8,
    keywords: { upright: ["speed", "movement", "communication"], reversed: ["delays", "mixed signals", "scattered actions"] },
    meanings: { upright: "Things accelerate; messages, plans, and changes move quickly.", reversed: "Momentum is choppy; clarify priorities before pushing harder." }
  },
  { id: "nine-of-wands", name: "Nine of Wands", arcana: "Minor", suit: "Wands", number: 9,
    keywords: { upright: ["resilience", "perseverance", "wounded strength"], reversed: ["defensiveness", "hypervigilance", "weariness"] },
    meanings: { upright: "You’ve been through much, but your spirit still stands.", reversed: "Armor meant to protect now keeps connection at a distance." }
  },
  { id: "ten-of-wands", name: "Ten of Wands", arcana: "Minor", suit: "Wands", number: 10,
    keywords: { upright: ["burden", "responsibility", "overload"], reversed: ["release", "delegation", "dropping weight"] },
    meanings: { upright: "You carry a lot; not all of it must be carried alone.", reversed: "It’s time to set down what is no longer truly yours to hold." }
  },
  { id: "page-of-wands", name: "Page of Wands", arcana: "Minor", suit: "Wands", number: 11,
    keywords: { upright: ["curiosity", "exploration", "playful fire"], reversed: ["restlessness", "scattered sparks", "doubt"] },
    meanings: { upright: "A playful urge to explore or create wants your attention.", reversed: "Ideas flare but fizzle without grounding or trust." }
  },
  { id: "knight-of-wands", name: "Knight of Wands", arcana: "Minor", suit: "Wands", number: 12,
    keywords: { upright: ["adventure", "bold action", "passion"], reversed: ["impulsiveness", "inconsistency", "burnout"] },
    meanings: { upright: "Bold, passionate movement can open thrilling paths.", reversed: "Charging ahead without context leaves scorched ground." }
  },
  { id: "queen-of-wands", name: "Queen of Wands", arcana: "Minor", suit: "Wands", number: 13,
    keywords: { upright: ["charisma", "confidence", "warm leadership"], reversed: ["self-consciousness", "hidden fire", "jealousy"] },
    meanings: { upright: "You radiate magnetic warmth when you stand in your fire.", reversed: "Shrinking your light to soothe others dims you, not them." }
  },
  { id: "king-of-wands", name: "King of Wands", arcana: "Minor", suit: "Wands", number: 14,
    keywords: { upright: ["vision", "inspired leadership", "direction"], reversed: ["domineering", "impulsive rule", "rigid vision"] },
    meanings: { upright: "Lead with vision and courage; your passion can guide others.", reversed: "Clutching control or demanding loyalty stifles your own fire." }
  },

  // Cups
  { id: "ace-of-cups", name: "Ace of Cups", arcana: "Minor", suit: "Cups", number: 1,
    keywords: { upright: ["new feelings", "emotional opening", "love"], reversed: ["blocked emotions", "emptiness", "hesitation"] },
    meanings: { upright: "A fresh wave of feeling or connection flows toward you.", reversed: "Your heart wants to open, but fear or hurt keeps the lid on." }
  },
  { id: "two-of-cups", name: "Two of Cups", arcana: "Minor", suit: "Cups", number: 2,
    keywords: { upright: ["partnership", "mutual care", "union"], reversed: ["imbalance", "misunderstanding", "disconnection"] },
    meanings: { upright: "Mutual attraction or understanding deepens a bond.", reversed: "Connection feels uneven; honest sharing could rebalance." }
  },
  { id: "three-of-cups", name: "Three of Cups", arcana: "Minor", suit: "Cups", number: 3,
    keywords: { upright: ["friendship", "celebration", "community"], reversed: ["overindulgence", "feeling left out", "social drain"] },
    meanings: { upright: "Joy shared with others multiplies its warmth.", reversed: "Too much performing and not enough authentic connection." }
  },
  { id: "four-of-cups", name: "Four of Cups", arcana: "Minor", suit: "Cups", number: 4,
    keywords: { upright: ["contemplation", "boredom", "emotional distance"], reversed: ["reawakening", "new interest", "shift in focus"] },
    meanings: { upright: "You feel detached; a quiet reevaluation is underway.", reversed: "A spark returns where apathy once sat heavily." }
  },
  { id: "five-of-cups", name: "Five of Cups", arcana: "Minor", suit: "Cups", number: 5,
    keywords: { upright: ["grief", "regret", "disappointment"], reversed: ["acceptance", "moving on", "perspective shift"] },
    meanings: { upright: "Loss or regret colors your view, eclipsing what remains.", reversed: "You begin to turn toward what is still possible and present." }
  },
  { id: "six-of-cups", name: "Six of Cups", arcana: "Minor", suit: "Cups", number: 6,
    keywords: { upright: ["nostalgia", "kindness", "innocence"], reversed: ["living in the past", "rose-colored memory", "stuckness"] },
    meanings: { upright: "Gentle memories and simple joys soften the present.", reversed: "Clinging to what was keeps you from fully inhabiting now." }
  },
  { id: "seven-of-cups", name: "Seven of Cups", arcana: "Minor", suit: "Cups", number: 7,
    keywords: { upright: ["choices", "fantasy", "possibility"], reversed: ["clarity", "grounded choice", "disillusionment"] },
    meanings: { upright: "So many options shimmer; not all are real or right for you.", reversed: "Illusions clear; you see which choice truly matters." }
  },
  { id: "eight-of-cups", name: "Eight of Cups", arcana: "Minor", suit: "Cups", number: 8,
    keywords: { upright: ["departure", "searching", "emotional truth"], reversed: ["avoidance of leaving", "fear of change", "return"] },
    meanings: { upright: "You walk away from what no longer nourishes your spirit.", reversed: "You sense it’s time to leave, yet hesitation keeps you lingering." }
  },
  { id: "nine-of-cups", name: "Nine of Cups", arcana: "Minor", suit: "Cups", number: 9,
    keywords: { upright: ["contentment", "wish fulfilled", "gratitude"], reversed: ["hollow success", "overindulgence", "discontent"] },
    meanings: { upright: "Savor the sweetness of what you’ve created and received.", reversed: "Outer comfort doesn’t fully address inner longing." }
  },
  { id: "ten-of-cups", name: "Ten of Cups", arcana: "Minor", suit: "Cups", number: 10,
    keywords: { upright: ["emotional fulfillment", "family", "harmony"], reversed: ["cracks beneath smiles", "misaligned expectations", "strain"] },
    meanings: { upright: "A sense of emotional home and shared joy surrounds you.", reversed: "Idealized images of happiness clash with lived reality." }
  },
  { id: "page-of-cups", name: "Page of Cups", arcana: "Minor", suit: "Cups", number: 11,
    keywords: { upright: ["sensitivity", "creative feeling", "gentle curiosity"], reversed: ["emotional overwhelm", "shyness", "fear of vulnerability"] },
    meanings: { upright: "Soft, surprising feelings or intuitive nudges ask to be noticed.", reversed: "You sense much but struggle to express or trust it." }
  },
  { id: "knight-of-cups", name: "Knight of Cups", arcana: "Minor", suit: "Cups", number: 12,
    keywords: { upright: ["romance", "idealism", "heart-led action"], reversed: ["escapism", "moodiness", "unreliable emotion"] },
    meanings: { upright: "You’re moved to follow your heart and share what you feel.", reversed: "Chasing ideal feelings can distract from grounded care." }
  },
  { id: "queen-of-cups", name: "Queen of Cups", arcana: "Minor", suit: "Cups", number: 13,
    keywords: { upright: ["empathy", "emotional depth", "intuitive care"], reversed: ["emotional depletion", "overgiving", "self-neglect"] },
    meanings: { upright: "Your sensitivity is a gift; it can hold and heal gently.", reversed: "Holding everyone else’s feelings leaves yours unattended." }
  },
  { id: "king-of-cups", name: "King of Cups", arcana: "Minor", suit: "Cups", number: 14,
    keywords: { upright: ["emotional maturity", "calm", "compassionate leadership"], reversed: ["emotional suppression", "manipulation", "instability"] },
    meanings: { upright: "You can stay steady amidst waves and still feel deeply.", reversed: "Stuffed-down emotion leaks out in sideways, confusing ways." }
  },

  // Swords
  { id: "ace-of-swords", name: "Ace of Swords", arcana: "Minor", suit: "Swords", number: 1,
    keywords: { upright: ["clarity", "truth", "new idea"], reversed: ["confusion", "miscommunication", "fog"] },
    meanings: { upright: "A sharp insight or honest conversation cuts through haze.", reversed: "Mixed messages and doubts keep the picture unclear." }
  },
  { id: "two-of-swords", name: "Two of Swords", arcana: "Minor", suit: "Swords", number: 2,
    keywords: { upright: ["stalemate", "difficult choice", "blocked emotion"], reversed: ["decision", "information revealed", "movement"] },
    meanings: { upright: "You sit between choices, guarding your heart and mind.", reversed: "New information or feeling pushes the decision forward." }
  },
  { id: "three-of-swords", name: "Three of Swords", arcana: "Minor", suit: "Swords", number: 3,
    keywords: { upright: ["heartache", "painful truth", "sorrow"], reversed: ["healing", "release", "processing pain"] },
    meanings: { upright: "A sharp hurt or disappointment asks to be acknowledged.", reversed: "You begin to gently remove the swords and tend the wound." }
  },
  { id: "four-of-swords", name: "Four of Swords", arcana: "Minor", suit: "Swords", number: 4,
    keywords: { upright: ["rest", "recovery", "quiet"], reversed: ["restlessness", "burnout", "ignoring exhaustion"] },
    meanings: { upright: "Stepping back restores your clarity and strength.", reversed: "You need rest, but guilt or anxiety keeps you moving." }
  },
  { id: "five-of-swords", name: "Five of Swords", arcana: "Minor", suit: "Swords", number: 5,
    keywords: { upright: ["conflict", "hollow victory", "tension"], reversed: ["repair", "reflection", "moving on"] },
    meanings: { upright: "Winning at any cost can leave a lonely aftermath.", reversed: "You reflect on conflict and seek healthier ways to engage." }
  },
  { id: "six-of-swords", name: "Six of Swords", arcana: "Minor", suit: "Swords", number: 6,
    keywords: { upright: ["transition", "moving on", "gradual healing"], reversed: ["stuckness", "unfinished business", "reluctance"] },
    meanings: { upright: "You cross slowly from rough waters toward calmer shores.", reversed: "Part of you still faces backward, unsure about leaving." }
  },
  { id: "seven-of-swords", name: "Seven of Swords", arcana: "Minor", suit: "Swords", number: 7,
    keywords: { upright: ["strategy", "secrecy", "cunning"], reversed: ["truth revealed", "self-deception", "coming clean"] },
    meanings: { upright: "Subtle moves and quiet planning shape the situation.", reversed: "Hidden motives or self-deception come into the light." }
  },
  { id: "eight-of-swords", name: "Eight of Swords", arcana: "Minor", suit: "Swords", number: 8,
    keywords: { upright: ["restriction", "self-limiting beliefs", "fear"], reversed: ["release", "new perspective", "freedom"] },
    meanings: { upright: "You feel trapped by thoughts more than by reality.", reversed: "You start to loosen the mental binds you put on yourself." }
  },
  { id: "nine-of-swords", name: "Nine of Swords", arcana: "Minor", suit: "Swords", number: 9,
    keywords: { upright: ["anxiety", "sleeplessness", "worry"], reversed: ["relief", "sharing burdens", "perspective"] },
    meanings: { upright: "Night thoughts spiral; fear magnifies every shadow.", reversed: "Naming fears or sharing them lessens their grip." }
  },
  { id: "ten-of-swords", name: "Ten of Swords", arcana: "Minor", suit: "Swords", number: 10,
    keywords: { upright: ["rock bottom", "ending", "collapse"], reversed: ["dawn after dark", "recovery", "acceptance"] },
    meanings: { upright: "A painful cycle reaches its undeniable end.", reversed: "From this low point, there is only upward movement left." }
  },
  { id: "page-of-swords", name: "Page of Swords", arcana: "Minor", suit: "Swords", number: 11,
    keywords: { upright: ["curiosity", "questions", "mental spark"], reversed: ["gossip", "overthinking", "nervous energy"] },
    meanings: { upright: "New ideas and questions flutter through your mind.", reversed: "Mental energy churns without rest or focus." }
  },
  { id: "knight-of-swords", name: "Knight of Swords", arcana: "Minor", suit: "Swords", number: 12,
    keywords: { upright: ["direct action", "assertiveness", "swift thought"], reversed: ["recklessness", "harsh words", "tunnel vision"] },
    meanings: { upright: "You move quickly in defense of a belief or idea.", reversed: "Charging ahead without nuance can cut more than it clarifies." }
  },
  { id: "queen-of-swords", name: "Queen of Swords", arcana: "Minor", suit: "Swords", number: 13,
    keywords: { upright: ["discernment", "honesty", "clear boundaries"], reversed: ["coldness", "bitterness", "overly sharp critique"] },
    meanings: { upright: "You see clearly and can speak truth with precision.", reversed: "Protection through sharpness risks cutting allies, too." }
  },
  { id: "king-of-swords", name: "King of Swords", arcana: "Minor", suit: "Swords", number: 14,
    keywords: { upright: ["logic", "authority", "mental mastery"], reversed: ["rigid thinking", "abuse of power", "detachment"] },
    meanings: { upright: "Lead with clarity, logic, and integrity of thought.", reversed: "Intellect without empathy becomes a blunted blade." }
  },

  // Pentacles
  { id: "ace-of-pentacles", name: "Ace of Pentacles", arcana: "Minor", suit: "Pentacles", number: 1,
    keywords: { upright: ["new opportunity", "material beginning", "seed"], reversed: ["missed chance", "hesitation", "unstable start"] },
    meanings: { upright: "A tangible chance for growth or security appears.", reversed: "An opportunity feels shaky or goes unclaimed—for now." }
  },
  { id: "two-of-pentacles", name: "Two of Pentacles", arcana: "Minor", suit: "Pentacles", number: 2,
    keywords: { upright: ["juggling", "adaptability", "balance"], reversed: ["overwhelm", "dropped balls", "disorganization"] },
    meanings: { upright: "You balance many moving pieces with flexible grace.", reversed: "The juggling act strains; it may be time to simplify." }
  },
  { id: "three-of-pentacles", name: "Three of Pentacles", arcana: "Minor", suit: "Pentacles", number: 3,
    keywords: { upright: ["collaboration", "craft", "learning"], reversed: ["misalignment", "ego clash", "lack of recognition"] },
    meanings: { upright: "Shared effort and skill-building strengthen the project.", reversed: "Working styles or values clash, slowing progress." }
  },
  { id: "four-of-pentacles", name: "Four of Pentacles", arcana: "Minor", suit: "Pentacles", number: 4,
    keywords: { upright: ["security", "holding on", "control"], reversed: ["letting go", "generosity", "loosening grip"] },
    meanings: { upright: "You cling to what you have to feel safe and steady.", reversed: "Relaxing your grip opens room for flow and trust." }
  },
  { id: "five-of-pentacles", name: "Five of Pentacles", arcana: "Minor", suit: "Pentacles", number: 5,
    keywords: { upright: ["scarcity", "struggle", "feeling left out"], reversed: ["support found", "recovery", "new resources"] },
    meanings: { upright: "Material or emotional lack weighs heavily on you.", reversed: "You begin to notice doors and hands quietly open to you." }
  },
  { id: "six-of-pentacles", name: "Six of Pentacles", arcana: "Minor", suit: "Pentacles", number: 6,
    keywords: { upright: ["generosity", "support", "exchange"], reversed: ["strings attached", "imbalance", "resentment"] },
    meanings: { upright: "Giving and receiving create a caring, reciprocal flow.", reversed: "Power dynamics skew the balance of help and gratitude." }
  },
  { id: "seven-of-pentacles", name: "Seven of Pentacles", arcana: "Minor", suit: "Pentacles", number: 7,
    keywords: { upright: ["patience", "assessment", "long-term view"], reversed: ["impatience", "doubt", "questioning investment"] },
    meanings: { upright: "You pause to review growth and decide what to tend next.", reversed: "Frustration with slow progress tempts you to abandon the garden." }
  },
  { id: "eight-of-pentacles", name: "Eight of Pentacles", arcana: "Minor", suit: "Pentacles", number: 8,
    keywords: { upright: ["skill", "craftsmanship", "steady work"], reversed: ["perfectionism", "boredom", "half-hearted effort"] },
    meanings: { upright: "Focused practice refines your craft and confidence.", reversed: "Work without meaning or care drains your energy." }
  },
  { id: "nine-of-pentacles", name: "Nine of Pentacles", arcana: "Minor", suit: "Pentacles", number: 9,
    keywords: { upright: ["self-sufficiency", "enjoyment", "comfort"], reversed: ["loneliness", "work without pleasure", "overdependence"] },
    meanings: { upright: "You stand in the garden you’ve grown; savor your autonomy.", reversed: "Comfort without connection or rest feels strangely empty." }
  },
  { id: "ten-of-pentacles", name: "Ten of Pentacles", arcana: "Minor", suit: "Pentacles", number: 10,
    keywords: { upright: ["legacy", "family stability", "long-term security"], reversed: ["inheritance issues", "fragile foundations", "values clash"] },
    meanings: { upright: "Long-term roots, resources, or community support you.", reversed: "Old patterns around money or family strain the structure." }
  },
  { id: "page-of-pentacles", name: "Page of Pentacles", arcana: "Minor", suit: "Pentacles", number: 11,
    keywords: { upright: ["student energy", "practical curiosity", "new project"], reversed: ["procrastination", "lack of follow-through", "distraction"] },
    meanings: { upright: "You’re ready to learn or begin something tangible and grounded.", reversed: "Interest exists, but scattered focus slows real progress." }
  },
  { id: "knight-of-pentacles", name: "Knight of Pentacles", arcana: "Minor", suit: "Pentacles", number: 12,
    keywords: { upright: ["reliability", "steady effort", "persistence"], reversed: ["stagnation", "rigidity", "bored routine"] },
    meanings: { upright: "Slow, consistent steps build lasting security.", reversed: "Life feels all duty, no spark; routines may need re-enchantment." }
  },
  { id: "queen-of-pentacles", name: "Queen of Pentacles", arcana: "Minor", suit: "Pentacles", number: 13,
    keywords: { upright: ["nurturing practicality", "comfort", "grounded care"], reversed: ["overextension", "self-neglect", "imbalance at home"] },
    meanings: { upright: "You nurture others and your world through grounded kindness.", reversed: "Caring for everything but yourself drains your reserves." }
  },
  { id: "king-of-pentacles", name: "King of Pentacles", arcana: "Minor", suit: "Pentacles", number: 14,
    keywords: { upright: ["stability", "prosperity", "responsible leadership"], reversed: ["materialism", "stubbornness", "fear of loss"] },
    meanings: { upright: "You can steward resources with generosity and wisdom.", reversed: "Fear of scarcity or loss tightens your grip too much." }
  }
];

const TAROT_HISTORY_KEY = "esoteric-echoes-tarot-history";

function initTarotIfPresent() {
  const table = document.getElementById("tarot-table");
  const spreadSelect = document.getElementById("tarot-spread-select");
  const drawBtn = document.getElementById("tarot-draw-btn");
  if (!table || !spreadSelect || !drawBtn) return;

  const notesInput = document.getElementById("tarot-notes-input");
  const saveBtn = document.getElementById("tarot-save-reading-btn");
  const statusEl = document.getElementById("tarot-notes-status");
  const historyList = document.getElementById("tarot-history-list");
  const clearBtn = document.getElementById("tarot-clear-history-btn");

  let currentSpreadId = spreadSelect.value || "single";
  let currentCards = [];

  spreadSelect.addEventListener("change", () => {
    currentSpreadId = spreadSelect.value;
  });

  drawBtn.addEventListener("click", () => {
    currentCards = drawSpread(currentSpreadId);
    renderSpread(table, currentCards, currentSpreadId);
    if (notesInput) notesInput.value = "";
    if (statusEl) statusEl.textContent = "";
  });

  if (saveBtn && notesInput && statusEl) {
    saveBtn.addEventListener("click", () => {
      if (!currentCards.length) {
        statusEl.textContent = "Draw a spread before saving.";
        return;
      }
      const reading = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        spreadId: currentSpreadId,
        cards: currentCards,
        notes: notesInput.value.trim()
      };
      saveReading(reading);
      statusEl.textContent = "Reading saved locally.";
      renderHistory(historyList);
    });
  }

  if (clearBtn && historyList) {
    clearBtn.addEventListener("click", () => {
      if (confirm("Clear all saved tarot readings in this browser?")) {
        localStorage.removeItem(TAROT_HISTORY_KEY);
        renderHistory(historyList);
      }
    });
  }

  renderHistory(historyList);
}

function drawSpread(spreadId) {
  const spread = TAROT_SPREADS[spreadId] || TAROT_SPREADS.single;
  const positions = spread.positions;
  const deck = [...TAROT_DECK].sort(() => Math.random() - 0.5);
  const drawn = deck.slice(0, positions.length);
  return drawn.map((card, index) => {
    const isReversed = Math.random() < 0.5;
    return {
      ...card,
      positionMeta: positions[index],
      orientation: isReversed ? "reversed" : "upright",
      meaning: isReversed ? card.meanings.reversed : card.meanings.upright,
      keywordsActive: isReversed ? (card.keywords.reversed || []) : (card.keywords.upright || [])
    };
  });
}

function renderSpread(container, cards, spreadId) {
  container.innerHTML = "";
  if (spreadId === "celticCross") container.classList.add("tarot-table-celtic");
  else container.classList.remove("tarot-table-celtic");
  if (!cards.length) return;

  cards.forEach((card) => {
    const wrapper = document.createElement("div");
    wrapper.className = "tarot-card";
    wrapper.setAttribute("tabindex", "0");
    const inner = document.createElement("div");
    inner.className = "tarot-card-inner";
    const back = document.createElement("div");
    back.className = "tarot-card-face tarot-card-back";
    back.innerHTML = "✶";
    const front = document.createElement("div");
    front.className = "tarot-card-face tarot-card-front";
    front.innerHTML = `
      <div>
        <div class="tarot-card-position">${card.positionMeta.label}</div>
        <div class="tarot-card-name">${card.name}</div>
        <div class="tarot-card-orientation">${card.orientation === "reversed" ? "Reversed" : "Upright"}</div>
      </div>
      <div>
        <p class="tarot-card-meaning">${card.meaning}</p>
        <p class="tarot-card-keywords">${(card.keywordsActive || []).join(" · ")}</p>
      </div>
    `;
    inner.appendChild(back);
    inner.appendChild(front);
    wrapper.appendChild(inner);
    container.appendChild(wrapper);

    function flip() {
      wrapper.classList.toggle("is-flipped");
    }

    wrapper.addEventListener("click", flip);
    wrapper.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        flip();
      }
    });
  });
}

function saveReading(reading) {
  let existing = [];
  try {
    existing = JSON.parse(localStorage.getItem(TAROT_HISTORY_KEY) || "[]");
  } catch {
    existing = [];
  }
  existing.unshift(reading);
  existing = existing.slice(0, 30);
  localStorage.setItem(TAROT_HISTORY_KEY, JSON.stringify(existing));
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(TAROT_HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

function renderHistory(listEl) {
  if (!listEl) return;
  const history = loadHistory();
  listEl.innerHTML = "";
  if (!history.length) {
    const li = document.createElement("li");
    li.className = "tarot-history-item";
    li.textContent = "No saved readings yet.";
    listEl.appendChild(li);
    return;
  }
  history.forEach((reading) => {
    const li = document.createElement("li");
    li.className = "tarot-history-item";
    const date = new Date(reading.timestamp);
    const spreadMeta = TAROT_SPREADS[reading.spreadId] || TAROT_SPREADS.single;
    const meta = document.createElement("div");
    meta.className = "tarot-history-meta";
    meta.textContent = `${date.toLocaleString()} · ${spreadMeta.label}`;
    const cards = document.createElement("div");
    cards.className = "tarot-history-cards";
    cards.textContent = reading.cards.map((c) => c.name).join(" · ");
    li.appendChild(meta);
    li.appendChild(cards);
    if (reading.notes) {
      const notes = document.createElement("div");
      notes.style.marginTop = "0.2rem";
      notes.style.color = "#9ca3af";
      notes.style.fontSize = "0.76rem";
      notes.textContent = `Notes: ${reading.notes}`;
      li.appendChild(notes);
    }
    listEl.appendChild(li);
  });
}
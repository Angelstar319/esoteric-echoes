// Site-Wide Search Functionality
(function() {
  'use strict';

  let searchIndex = [];
  let isSearchOpen = false;

  // Build search index from all content sources
  async function buildSearchIndex() {
    const baseRoot = window.Site?.computeBaseRoot ? window.Site.computeBaseRoot() : '';
    const sources = [];

    try {
      // Load wisdom posts
      const wisdomResponse = await fetch(`${baseRoot}/assets/data/wisdom-posts.json`);
      const wisdomPosts = await wisdomResponse.json();
      wisdomPosts.forEach(post => {
        sources.push({
          type: 'wisdom',
          title: post.title,
          content: post.content,
          category: post.category,
          date: post.date,
          url: `${baseRoot}/wisdom.html#${post.id}`,
          excerpt: post.content.substring(0, 200)
        });
      });

      // Load stories
      const storiesResponse = await fetch(`${baseRoot}/assets/data/stories.json`);
      const stories = await storiesResponse.json();
      stories.forEach(story => {
        sources.push({
          type: 'story',
          title: story.title,
          content: story.content,
          category: story.category,
          date: story.date,
          url: `${baseRoot}/stories/${story.category}.html#${story.id}`,
          excerpt: story.content.substring(0, 200)
        });
      });

      // Load tarot cards
      const tarotResponse = await fetch(`${baseRoot}/assets/data/tarot-cards.json`);
      const tarotCards = await tarotResponse.json();
      tarotCards.forEach(card => {
        sources.push({
          type: 'tarot',
          title: card.name,
          content: `${card.upright} ${card.reversed} ${card.description}`,
          category: 'tarot',
          url: `${baseRoot}/tarot.html`,
          excerpt: card.description
        });
      });

      // Add static pages
      sources.push(
        {
          type: 'page',
          title: 'Home',
          content: 'Esoteric Echoes stories musings digital art reflection curiosity',
          url: `${baseRoot}/`,
          excerpt: 'A sanctuary for seekers'
        },
        {
          type: 'page',
          title: 'Digital Art',
          content: 'digital art sigils geometry cosmic sacred',
          url: `${baseRoot}/digital-art.html`,
          excerpt: 'A playful collection exploring geometry, color, and intention'
        },
        {
          type: 'page',
          title: 'Contact',
          content: 'contact email reach out connect',
          url: `${baseRoot}/contact.html`,
          excerpt: 'Get in touch'
        }
      );

      searchIndex = sources;
      return searchIndex;
    } catch (error) {
      console.error('Error building search index:', error);
      return [];
    }
  }

  // Perform search
  function search(query) {
    if (!query || query.length < 2) return [];

    const lowerQuery = query.toLowerCase();
    const words = lowerQuery.split(/\s+/);

    return searchIndex
      .map(item => {
        let score = 0;
        const titleLower = item.title.toLowerCase();
        const contentLower = item.content.toLowerCase();

        // Exact title match (highest score)
        if (titleLower === lowerQuery) {
          score += 100;
        }

        // Title contains query
        if (titleLower.includes(lowerQuery)) {
          score += 50;
        }

        // Content contains full query
        if (contentLower.includes(lowerQuery)) {
          score += 20;
        }

        // Individual words in title
        words.forEach(word => {
          if (titleLower.includes(word)) {
            score += 10;
          }
          if (contentLower.includes(word)) {
            score += 5;
          }
        });

        // Category match
        if (item.category && item.category.toLowerCase().includes(lowerQuery)) {
          score += 15;
        }

        return { ...item, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20); // Limit to top 20 results
  }

  // Highlight search terms in text
  function highlightText(text, query) {
    if (!query) return text;
    
    const words = query.toLowerCase().split(/\s+/);
    let highlighted = text;
    
    words.forEach(word => {
      if (word.length < 2) return;
      const regex = new RegExp(`(${word})`, 'gi');
      highlighted = highlighted.replace(regex, '<mark>$1</mark>');
    });
    
    return highlighted;
  }

  // Get context snippet around matched term
  function getContextSnippet(content, query, length = 150) {
    const lowerContent = content.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const index = lowerContent.indexOf(lowerQuery);
    
    if (index === -1) {
      return content.substring(0, length) + '...';
    }
    
    const start = Math.max(0, index - 50);
    const end = Math.min(content.length, index + query.length + 100);
    
    let snippet = content.substring(start, end);
    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';
    
    return snippet;
  }

  // Render search results
  function renderResults(results, query) {
    const container = document.getElementById('search-results');
    if (!container) return;

    if (results.length === 0) {
      container.innerHTML = '<p class="search-no-results">No results found for "' + query + '"</p>';
      return;
    }

    const baseRoot = window.Site?.computeBaseRoot ? window.Site.computeBaseRoot() : '';

    container.innerHTML = results.map(result => {
      const snippet = getContextSnippet(result.content, query);
      const highlightedSnippet = highlightText(snippet, query);
      const highlightedTitle = highlightText(result.title, query);
      
      const typeLabel = {
        'wisdom': '📖 Wisdom',
        'story': '📝 Story',
        'tarot': '🔮 Tarot',
        'page': '📄 Page'
      }[result.type] || result.type;

      return `
        <a href="${baseRoot}${result.url}" class="search-result">
          <div class="search-result-type">${typeLabel}</div>
          <h4>${highlightedTitle}</h4>
          <p>${highlightedSnippet}</p>
          ${result.category ? `<span class="search-result-category">${result.category}</span>` : ''}
        </a>
      `;
    }).join('');
  }

  // Open search modal
  function openSearch() {
    const modal = document.getElementById('search-modal');
    if (!modal) return;

    modal.classList.add('active');
    isSearchOpen = true;

    const input = document.getElementById('search-input');
    if (input) {
      input.focus();
    }

    document.body.style.overflow = 'hidden';
  }

  // Close search modal
  function closeSearch() {
    const modal = document.getElementById('search-modal');
    if (!modal) return;

    modal.classList.remove('active');
    isSearchOpen = false;

    const input = document.getElementById('search-input');
    if (input) {
      input.value = '';
    }

    const results = document.getElementById('search-results');
    if (results) {
      results.innerHTML = '';
    }

    document.body.style.overflow = '';
  }

  // Initialize search UI
  function initSearchUI() {
    // Create search modal HTML
    const modal = document.createElement('div');
    modal.id = 'search-modal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content search-modal-content">
        <div class="search-header">
          <input 
            type="text" 
            id="search-input" 
            placeholder="Search wisdom, stories, tarot cards..." 
            autocomplete="off"
          />
          <button class="close-modal" onclick="SiteSearch.close()">✕</button>
        </div>
        <div id="search-results" class="search-results"></div>
        <div class="search-footer">
          <p>💡 Tip: Press <kbd>/</kbd> to open search, <kbd>Esc</kbd> to close</p>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    // Add search input handler with debounce
    const input = document.getElementById('search-input');
    let debounceTimer;
    
    input?.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const query = e.target.value.trim();
        if (query.length < 2) {
          document.getElementById('search-results').innerHTML = '';
          return;
        }
        const results = search(query);
        renderResults(results, query);
      }, 300);
    });

    // Close on background click
    modal.addEventListener('click', (e) => {
      if (e.target.id === 'search-modal') {
        closeSearch();
      }
    });

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Open search with "/" key
      if (e.key === '/' && !isSearchOpen && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        openSearch();
      }
      
      // Close search with Escape
      if (e.key === 'Escape' && isSearchOpen) {
        closeSearch();
      }
    });

    // Add CSS styles
    const style = document.createElement('style');
    style.textContent = `
      .search-modal-content {
        max-width: 700px;
        width: 95%;
        max-height: 80vh;
        padding: 0;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      
      .search-header {
        padding: 1.5rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        display: flex;
        gap: 1rem;
        align-items: center;
      }
      
      #search-input {
        flex: 1;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 10px;
        padding: 0.8rem 1rem;
        color: var(--text);
        font-size: 1rem;
      }
      
      #search-input:focus {
        outline: none;
        border-color: var(--brand);
        box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.2);
      }
      
      .search-results {
        flex: 1;
        overflow-y: auto;
        padding: 1rem;
      }
      
      .search-result {
        display: block;
        padding: 1rem;
        margin-bottom: 0.5rem;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        text-decoration: none;
        color: var(--text);
        transition: all 0.3s ease;
      }
      
      .search-result:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: var(--brand);
        transform: translateX(4px);
      }
      
      .search-result h4 {
        margin: 0.5rem 0;
        color: var(--text);
      }
      
      .search-result p {
        color: var(--muted);
        font-size: 0.9rem;
        margin: 0.5rem 0;
        line-height: 1.6;
      }
      
      .search-result mark {
        background: rgba(167, 139, 250, 0.3);
        color: var(--brand);
        padding: 0.1rem 0.2rem;
        border-radius: 3px;
      }
      
      .search-result-type {
        font-size: 0.85rem;
        color: var(--muted);
        font-weight: 600;
      }
      
      .search-result-category {
        display: inline-block;
        margin-top: 0.5rem;
        padding: 0.25rem 0.75rem;
        background: rgba(167, 139, 250, 0.15);
        border: 1px solid rgba(167, 139, 250, 0.3);
        border-radius: 20px;
        font-size: 0.85rem;
        color: var(--brand);
      }
      
      .search-no-results {
        text-align: center;
        color: var(--muted);
        padding: 2rem;
      }
      
      .search-footer {
        padding: 1rem 1.5rem;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        text-align: center;
      }
      
      .search-footer p {
        margin: 0;
        font-size: 0.85rem;
        color: var(--muted);
      }
      
      .search-footer kbd {
        display: inline-block;
        padding: 0.2rem 0.5rem;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 4px;
        font-family: monospace;
        font-size: 0.9em;
      }
    `;
    document.head.appendChild(style);
  }

  // Initialize
  async function init() {
    await buildSearchIndex();
    initSearchUI();
  }

  // Export public API
  window.SiteSearch = {
    init,
    open: openSearch,
    close: closeSearch,
    search
  };

  // Auto-initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

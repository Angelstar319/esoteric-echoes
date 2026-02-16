// Tarot Card Reading Functionality
(function() {
  'use strict';

  let tarotCards = [];
  let currentReading = null;
  let readingHistory = [];

  // Load tarot cards data
  async function loadTarotCards() {
    try {
      const baseRoot = window.Site?.computeBaseRoot ? window.Site.computeBaseRoot() : '';
      const response = await fetch(`${baseRoot}/assets/data/tarot-cards.json`);
      tarotCards = await response.json();
      return tarotCards;
    } catch (error) {
      console.error('Error loading tarot cards:', error);
      return [];
    }
  }

  // Fisher-Yates shuffle algorithm
  function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Draw random cards
  function drawCards(count) {
    const shuffled = shuffleArray(tarotCards);
    return shuffled.slice(0, count).map(card => ({
      ...card,
      reversed: Math.random() < 0.5
    }));
  }

  // Get card meaning based on orientation
  function getCardMeaning(card) {
    return card.reversed ? card.reversed : card.upright;
  }

  // Single Card Reading
  function singleCardReading() {
    const cards = drawCards(1);
    currentReading = {
      type: 'single',
      cards: cards,
      date: new Date().toISOString(),
      interpretation: `Your card is ${cards[0].name}${cards[0].reversed ? ' (Reversed)' : ''}. ${getCardMeaning(cards[0])}`
    };
    return currentReading;
  }

  // Three Card Spread (Past-Present-Future)
  function threeCardSpread() {
    const cards = drawCards(3);
    currentReading = {
      type: 'three-card',
      cards: cards,
      positions: ['Past', 'Present', 'Future'],
      date: new Date().toISOString(),
      interpretation: `
        <strong>Past:</strong> ${cards[0].name}${cards[0].reversed ? ' (Reversed)' : ''} - ${getCardMeaning(cards[0])}<br><br>
        <strong>Present:</strong> ${cards[1].name}${cards[1].reversed ? ' (Reversed)' : ''} - ${getCardMeaning(cards[1])}<br><br>
        <strong>Future:</strong> ${cards[2].name}${cards[2].reversed ? ' (Reversed)' : ''} - ${getCardMeaning(cards[2])}
      `
    };
    return currentReading;
  }

  // Celtic Cross Spread (10 cards)
  function celticCrossSpread() {
    const cards = drawCards(10);
    const positions = [
      'Present Situation',
      'Challenge',
      'Past Foundation',
      'Recent Past',
      'Possible Outcome',
      'Immediate Future',
      'Your Attitude',
      'External Influences',
      'Hopes and Fears',
      'Final Outcome'
    ];
    
    currentReading = {
      type: 'celtic-cross',
      cards: cards,
      positions: positions,
      date: new Date().toISOString(),
      interpretation: positions.map((pos, idx) => 
        `<strong>${pos}:</strong> ${cards[idx].name}${cards[idx].reversed ? ' (Reversed)' : ''} - ${getCardMeaning(cards[idx])}`
      ).join('<br><br>')
    };
    return currentReading;
  }

  // Render card element
  function createCardElement(card, index, position = '') {
    const baseRoot = window.Site?.computeBaseRoot ? window.Site.computeBaseRoot() : '';
    const cardEl = document.createElement('div');
    cardEl.className = 'tarot-card';
    cardEl.dataset.index = index;
    
    if (position) {
      cardEl.dataset.position = position;
    }
    
    cardEl.innerHTML = `
      <div class="tarot-card-inner">
        <div class="tarot-card-face tarot-card-back"></div>
        <div class="tarot-card-face tarot-card-front">
          <img src="${baseRoot}${card.image}" alt="${card.name}" ${card.reversed ? 'style="transform: rotate(180deg);"' : ''}/>
          <div class="card-label">
            ${card.name}${card.reversed ? ' ↓' : ''}
          </div>
        </div>
      </div>
      ${position ? `<div class="card-position-label">${position}</div>` : ''}
    `;
    
    // Add flip on click
    cardEl.addEventListener('click', () => {
      if (!cardEl.classList.contains('flipped')) {
        setTimeout(() => {
          cardEl.classList.add('flipped');
        }, index * 200);
      }
    });
    
    return cardEl;
  }

  // Display reading
  function displayReading(reading, container) {
    container.innerHTML = '';
    
    const readingEl = document.createElement('div');
    readingEl.className = `reading-display ${reading.type}`;
    
    const cardsContainer = document.createElement('div');
    cardsContainer.className = 'reading-cards';
    
    reading.cards.forEach((card, idx) => {
      const position = reading.positions ? reading.positions[idx] : '';
      const cardEl = createCardElement(card, idx, position);
      cardsContainer.appendChild(cardEl);
    });
    
    readingEl.appendChild(cardsContainer);
    
    const interpretationEl = document.createElement('div');
    interpretationEl.className = 'reading-interpretation panel';
    interpretationEl.innerHTML = `
      <h3>Your Reading</h3>
      <div class="interpretation-text">${reading.interpretation}</div>
      <button class="btn outline mt-4" onclick="TarotReader.saveReading()">💾 Save Reading</button>
      <button class="btn outline mt-4" onclick="TarotReader.newReading()">🔮 New Reading</button>
    `;
    
    readingEl.appendChild(interpretationEl);
    container.appendChild(readingEl);
    
    // Auto-flip all cards after a delay
    setTimeout(() => {
      document.querySelectorAll('.tarot-card').forEach((card, idx) => {
        setTimeout(() => {
          card.classList.add('flipped');
        }, idx * 300);
      });
    }, 500);
  }

  // Save reading to localStorage
  function saveReading(event) {
    if (!currentReading) return;
    
    readingHistory = JSON.parse(localStorage.getItem('tarotReadings') || '[]');
    readingHistory.unshift(currentReading);
    
    // Keep only last 20 readings
    if (readingHistory.length > 20) {
      readingHistory = readingHistory.slice(0, 20);
    }
    
    localStorage.setItem('tarotReadings', JSON.stringify(readingHistory));
    
    // Show confirmation
    const btn = event ? event.target : document.querySelector('button[onclick*="saveReading"]');
    if (btn) {
      const originalText = btn.textContent;
      btn.textContent = '✓ Saved!';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
      }, 2000);
    }
  }

  // Load reading history
  function loadHistory() {
    return JSON.parse(localStorage.getItem('tarotReadings') || '[]');
  }

  // Display history
  function displayHistory(container) {
    const history = loadHistory();
    container.innerHTML = '';
    
    if (history.length === 0) {
      container.innerHTML = '<p class="center muted">No saved readings yet. Do a reading and save it to see it here!</p>';
      return;
    }
    
    const historyGrid = document.createElement('div');
    historyGrid.className = 'grid';
    
    history.forEach((reading, idx) => {
      const date = new Date(reading.date);
      const card = document.createElement('div');
      card.className = 'card panel';
      card.innerHTML = `
        <h4>${reading.type === 'single' ? '🎴 Single Card' : reading.type === 'three-card' ? '🔮 Three Card' : '✨ Celtic Cross'}</h4>
        <time>${date.toLocaleDateString()} at ${date.toLocaleTimeString()}</time>
        <p class="mt-2">${reading.cards.length} card${reading.cards.length > 1 ? 's' : ''} - ${reading.cards[0].name}</p>
        <button class="btn outline mt-4" onclick="TarotReader.viewHistoryReading(${idx})">View →</button>
      `;
      historyGrid.appendChild(card);
    });
    
    container.appendChild(historyGrid);
  }

  // View a reading from history
  function viewHistoryReading(index) {
    const history = loadHistory();
    const reading = history[index];
    if (reading) {
      currentReading = reading;
      const container = document.getElementById('reading-container');
      if (container) {
        displayReading(reading, container);
        container.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }

  // Initialize reading type buttons
  function initReadingButtons() {
    const buttons = {
      'single-card-btn': singleCardReading,
      'three-card-btn': threeCardSpread,
      'celtic-cross-btn': celticCrossSpread
    };
    
    Object.entries(buttons).forEach(([id, readingFn]) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', async () => {
          const container = document.getElementById('reading-container');
          if (!container) return;
          
          // Show loading
          container.innerHTML = '<div class="center"><div class="loading"></div><p class="mt-4">Shuffling the deck...</p></div>';
          
          // Wait for cards to load if needed
          if (tarotCards.length === 0) {
            await loadTarotCards();
          }
          
          // Simulate shuffle delay
          setTimeout(() => {
            const reading = readingFn();
            displayReading(reading, container);
          }, 1000);
        });
      }
    });
  }

  // New reading (reset)
  function newReading() {
    const container = document.getElementById('reading-container');
    if (container) {
      container.innerHTML = '';
    }
    currentReading = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Initialize
  async function init() {
    await loadTarotCards();
    initReadingButtons();
    
    // Load history if on history section
    const historyContainer = document.getElementById('history-container');
    if (historyContainer) {
      displayHistory(historyContainer);
    }
  }

  // Export public API
  window.TarotReader = {
    init,
    singleCardReading,
    threeCardSpread,
    celticCrossSpread,
    saveReading,
    viewHistoryReading,
    newReading,
    loadHistory
  };

  // Auto-initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// Mystical visual effects for Esoteric Echoes
(function() {
  'use strict';

  // Moon Phase Calculator
  function getMoonPhase() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const day = today.getDate();
    
    // Calculate Julian day
    let c, e;
    if (month < 3) {
      year--;
      month += 12;
    }
    ++month;
    c = 365.25 * year;
    e = 30.6 * month;
    const jd = c + e + day - 694039.09; // Julian day
    const phase = (jd / 29.53) % 1; // Moon cycle
    
    // Determine phase name
    if (phase < 0.0625 || phase >= 0.9375) return { name: 'new', icon: 'new.svg', description: 'New Moon' };
    if (phase < 0.1875) return { name: 'waxing-crescent', icon: 'waxing-crescent.svg', description: 'Waxing Crescent' };
    if (phase < 0.3125) return { name: 'first-quarter', icon: 'first-quarter.svg', description: 'First Quarter' };
    if (phase < 0.4375) return { name: 'waxing-gibbous', icon: 'waxing-gibbous.svg', description: 'Waxing Gibbous' };
    if (phase < 0.5625) return { name: 'full', icon: 'full.svg', description: 'Full Moon' };
    if (phase < 0.6875) return { name: 'waning-gibbous', icon: 'waning-gibbous.svg', description: 'Waning Gibbous' };
    if (phase < 0.8125) return { name: 'last-quarter', icon: 'last-quarter.svg', description: 'Last Quarter' };
    return { name: 'waning-crescent', icon: 'waning-crescent.svg', description: 'Waning Crescent' };
  }

  // Display moon phase in footer
  function displayMoonPhase() {
    const footer = document.querySelector('footer .container');
    if (!footer) return;
    
    const moonPhase = getMoonPhase();
    const baseRoot = window.Site?.computeBaseRoot ? window.Site.computeBaseRoot() : '';
    
    const moonDisplay = document.createElement('div');
    moonDisplay.className = 'moon-phase-display';
    moonDisplay.innerHTML = `
      <img src="${baseRoot}/assets/images/moon-phases/${moonPhase.icon}" alt="${moonPhase.description}" width="32" height="32"/>
      <span>${moonPhase.description}</span>
    `;
    
    footer.appendChild(moonDisplay);
  }

  // Cosmic cursor trail effect
  let cursorTrailEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const particles = [];
  const maxParticles = 30;
  
  function createParticle(x, y) {
    if (!cursorTrailEnabled) return;
    
    const particle = document.createElement('div');
    particle.className = 'cursor-particle';
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    document.body.appendChild(particle);
    
    particles.push({ element: particle, life: 1.0 });
    
    if (particles.length > maxParticles) {
      const old = particles.shift();
      old.element.remove();
    }
    
    setTimeout(() => {
      particle.remove();
      const index = particles.findIndex(p => p.element === particle);
      if (index > -1) particles.splice(index, 1);
    }, 800);
  }
  
  let lastX = 0, lastY = 0;
  let throttleTimer = null;
  
  document.addEventListener('mousemove', (e) => {
    const distance = Math.sqrt(Math.pow(e.clientX - lastX, 2) + Math.pow(e.clientY - lastY, 2));
    
    if (distance > 30 && !throttleTimer) {
      createParticle(e.clientX, e.clientY);
      lastX = e.clientX;
      lastY = e.clientY;
      throttleTimer = setTimeout(() => { throttleTimer = null; }, 50);
    }
  });

  // Parallax scroll effect
  function initParallax() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    
    const handleScroll = () => {
      const scrolled = window.pageYOffset;
      const parallaxElements = document.querySelectorAll('.hero, .panel');
      
      parallaxElements.forEach((el, index) => {
        const speed = 0.3 + (index * 0.05);
        const yPos = -(scrolled * speed);
        el.style.transform = `translateY(${yPos}px)`;
      });
    };
    
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  // Mystical quotes
  const mysticalQuotes = [
    "The universe is not outside of you. Look inside yourself; everything that you want, you already are.",
    "We are not human beings having a spiritual experience; we are spiritual beings having a human experience.",
    "The wound is the place where the Light enters you.",
    "Your task is not to seek for love, but merely to seek and find all the barriers within yourself that you have built against it.",
    "In the midst of movement and chaos, keep stillness inside of you.",
    "The quieter you become, the more you can hear.",
    "Everything in the universe is within you. Ask all from yourself.",
    "Let yourself be silently drawn by the strange pull of what you really love.",
    "What you seek is seeking you.",
    "The moon does not fight. It attacks no one. It does not worry. It does not try to crush others."
  ];

  function getRandomQuote() {
    return mysticalQuotes[Math.floor(Math.random() * mysticalQuotes.length)];
  }

  // Typing effect for quotes
  function typeWriter(element, text, speed = 50) {
    let i = 0;
    element.textContent = '';
    
    function type() {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(type, speed);
      }
    }
    
    type();
  }

  // Add quote to home page if element exists
  function addMysticalQuote() {
    const quoteContainer = document.querySelector('.mystical-quote');
    if (quoteContainer) {
      const quote = getRandomQuote();
      typeWriter(quoteContainer, quote, 40);
    }
  }

  // Smooth scroll for anchor links
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // Card shuffle animation utility (for tarot)
  window.shuffleAnimation = function(container, callback) {
    const cards = container.querySelectorAll('.tarot-card');
    let completed = 0;
    
    cards.forEach((card, index) => {
      setTimeout(() => {
        card.style.transform = `translateY(-20px) rotate(${Math.random() * 10 - 5}deg)`;
        setTimeout(() => {
          card.style.transform = '';
          completed++;
          if (completed === cards.length && callback) callback();
        }, 200);
      }, index * 50);
    });
  };

  // Initialize all effects
  function init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }
    
    displayMoonPhase();
    initParallax();
    initSmoothScroll();
    addMysticalQuote();
    
    // Add CSS for cursor trail if not present
    if (!document.getElementById('mystical-styles')) {
      const style = document.createElement('style');
      style.id = 'mystical-styles';
      style.textContent = `
        .cursor-particle {
          position: fixed;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(167, 139, 250, 0.8), rgba(52, 211, 153, 0.4));
          pointer-events: none;
          z-index: 9999;
          animation: fadeOut 0.8s ease-out forwards;
        }
        
        @keyframes fadeOut {
          from {
            opacity: 1;
            transform: scale(1);
          }
          to {
            opacity: 0;
            transform: scale(0.3);
          }
        }
        
        .moon-phase-display {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 2rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        
        .moon-phase-display img {
          filter: drop-shadow(0 0 8px rgba(244, 241, 222, 0.4));
        }
        
        .moon-phase-display span {
          color: var(--muted);
          font-size: 0.9rem;
          letter-spacing: 0.5px;
        }
        
        @media (prefers-reduced-motion: reduce) {
          .cursor-particle,
          .parallax-element {
            animation: none !important;
            transform: none !important;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }

  // Export utilities
  window.MysticalEffects = {
    getMoonPhase,
    getRandomQuote,
    typeWriter,
    shuffleAnimation: window.shuffleAnimation
  };

  // Auto-initialize
  init();
})();

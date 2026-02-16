// Global site config for easy customization
const Site = {
  title: 'Esoteric Echoes',
  email: 'maidment41@gmail.com',
  nav: [
    { href: '/', label: 'Home' },
    { href: '/stories/', label: 'Stories' },
    { href: '/wisdom.html', label: 'Wisdom' },
    { href: '/tarot.html', label: 'Tarot' },
    { href: '/digital-art.html', label: 'Art' },
    { href: '/share-your-thoughts.html', label: 'Share' },
    { href: '/contact.html', label: 'Contact' }
  ],
  social: {
    github: 'https://github.com/',
    x: 'https://x.com/',
    instagram: 'https://instagram.com/'
  },
  computeBaseRoot: computeBaseRoot
};

function activePath(path){
  const loc = window.location.pathname.replace(/index\.html$/, '');
  return loc === path || loc.endsWith(path);
}

function computeBaseRoot(){
  const isGH = location.hostname.endsWith('github.io');
  const firstSeg = window.location.pathname.split('/').filter(Boolean)[0] || '';
  return isGH ? '/' + firstSeg : '';
}

function renderHeader(){
  const header = document.querySelector('#site-header');
  if(!header) return;
  const baseRoot = computeBaseRoot();
  const links = Site.nav.map(n => `<a href="${baseRoot + n.href}" class="${activePath(n.href) ? 'active' : ''}">${n.label}</a>`).join('');
  header.innerHTML = `
    <div class="nav">
      <div class="wrap container">
        <a class="brand" href="${baseRoot}/"><img src="${baseRoot}/assets/images/favicon.svg" alt="logo"/><span>${Site.title}</span></a>
        <div class="spacer"></div>
        <nav class="menu" id="menu">${links}</nav>
        <button class="burger" id="burger" aria-label="Toggle menu">☰</button>
        <button class="search-button" onclick="SiteSearch?.open()" aria-label="Search site">🔍</button>
        <button class="theme-toggle" id="themeToggle" aria-label="Toggle theme">🌗</button>
      </div>
    </div>`;

  document.title = document.title ? document.title + ' · ' + Site.title : Site.title;

  document.getElementById('burger')?.addEventListener('click', () => {
    const m = document.getElementById('menu');
    m?.classList.toggle('open');
  });

  const tt = document.getElementById('themeToggle');
  if(tt){
    tt.addEventListener('click', ()=>{
      document.documentElement.classList.toggle('light');
    });
  }
}

function renderFooter(){
  const footer = document.querySelector('footer');
  if(!footer) return;
  const year = new Date().getFullYear();
  const baseRoot = computeBaseRoot();
  footer.innerHTML = `
    <div class="container">
      <div class="grid">
        <div class="card panel" style="grid-column: span 8;">
          <h3>About</h3>
          <p class="mt-2">${Site.title} is a quiet corner of the web for curiosity, reflection, and creative experiments. Read a while, then share your own spark.</p>
        </div>
        <div class="card panel" style="grid-column: span 4;">
          <h3>Connect</h3>
          <p class="mt-2">
            <a href="mailto:${Site.email}">Email</a> ·
            <a href="${Site.social.github}">GitHub</a> ·
            <a href="${Site.social.instagram}">Instagram</a>
          </p>
        </div>
      </div>
      <div class="mt-8 fineprint">© ${year} ${Site.title}. All rights reserved.</div>
    </div>`;
}

function mailtoFromForm(form){
  const name = encodeURIComponent(form.name?.value || 'Visitor');
  const email = encodeURIComponent(form.email?.value || '');
  const topic = encodeURIComponent(form.topic?.value || 'Thoughts');
  const message = encodeURIComponent(form.message?.value || '');
  const subject = `[${topic}] from ${name}`;
  const body = `From: ${name}%0AEmail: ${email}%0A%0A${message}`;
  return `mailto:${Site.email}?subject=${encodeURIComponent(subject)}&body=${body}`;
}

function prefixRootAbsoluteLinks(){
  const baseRoot = computeBaseRoot();
  document.querySelectorAll('a[href^="/"]').forEach(a=>{
    a.setAttribute('href', baseRoot + a.getAttribute('href'));
  });
  document.querySelectorAll('img[src^="/"]').forEach(img=>{
    img.setAttribute('src', baseRoot + img.getAttribute('src'));
  });
  document.querySelectorAll('link[href^="/"]').forEach(l=>{
    l.setAttribute('href', baseRoot + l.getAttribute('href'));
  });
  document.querySelectorAll('script[src^="/"]').forEach(s=>{
    s.setAttribute('src', baseRoot + s.getAttribute('src'));
  });
}

function init(){
  prefixRootAbsoluteLinks();
  renderHeader();
  renderFooter();
  // Mailto forms
  const f = document.querySelector('form[data-mailto]');
  if(f){
    f.addEventListener('submit', (e)=>{
      e.preventDefault();
      window.location.href = mailtoFromForm(f);
    });
  }
}

window.Site = { ...Site, init };

document.addEventListener('DOMContentLoaded', init);

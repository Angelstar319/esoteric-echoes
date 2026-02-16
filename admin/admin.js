// Admin Panel Core Functionality
(function() {
  'use strict';

  const DEFAULT_PASSWORD_HASH = 'e06911b8111b246be5d3b44991c564100e3c09dcfc135c10af347b95942afac3'; // SHA-256 hash of "esoteric2026"
  
  let currentSection = 'dashboard';
  let wisdomPosts = [];
  let stories = [];
  let artwork = [];
  let siteConfig = {};

  // Simple MD5 hash function (for demo purposes)
  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Check authentication
  function isAuthenticated() {
    return localStorage.getItem('admin_authenticated') === 'true';
  }

  // Login
  async function login(password) {
    const hash = await hashPassword(password);
    const storedHash = localStorage.getItem('admin_password_hash') || DEFAULT_PASSWORD_HASH;
    
    if (hash === storedHash) {
      localStorage.setItem('admin_authenticated', 'true');
      return true;
    }
    return false;
  }

  // Logout
  function logout() {
    localStorage.removeItem('admin_authenticated');
    window.location.reload();
  }

  // Change password
  async function changePassword(currentPassword, newPassword) {
    const currentHash = await hashPassword(currentPassword);
    const storedHash = localStorage.getItem('admin_password_hash') || DEFAULT_PASSWORD_HASH;
    
    if (currentHash !== storedHash) {
      throw new Error('Current password is incorrect');
    }
    
    const newHash = await hashPassword(newPassword);
    localStorage.setItem('admin_password_hash', newHash);
    return true;
  }

  // Show loading overlay
  function showLoading(message = 'Loading...') {
    let overlay = document.getElementById('loading-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'loading-overlay';
      overlay.className = 'loading-overlay';
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = `<div class="loading"></div><p>${message}</p>`;
    overlay.style.display = 'flex';
  }

  // Hide loading overlay
  function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
      overlay.style.display = 'none';
    }
  }

  // Show alert
  function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    const main = document.querySelector('.admin-main');
    if (main) {
      main.insertBefore(alertDiv, main.firstChild);
      setTimeout(() => alertDiv.remove(), 5000);
    }
  }

  // Load data from localStorage or GitHub
  async function loadData() {
    showLoading('Loading data...');
    
    try {
      // Try to load from GitHub if configured
      if (window.GitHubAPI && window.GitHubAPI.getToken()) {
        try {
          wisdomPosts = await window.GitHubAPI.loadDataFile('wisdom-posts.json') || [];
          stories = await window.GitHubAPI.loadDataFile('stories.json') || [];
          artwork = await window.GitHubAPI.loadDataFile('artwork.json') || [];
          siteConfig = await window.GitHubAPI.loadDataFile('site-config.json') || {};
          showAlert('Data loaded from GitHub', 'success');
        } catch (error) {
          console.warn('Could not load from GitHub, falling back to local:', error);
          loadLocalData();
        }
      } else {
        loadLocalData();
      }
    } catch (error) {
      console.error('Error loading data:', error);
      showAlert('Error loading data: ' + error.message, 'error');
    } finally {
      hideLoading();
    }
  }

  // Load data from localStorage
  function loadLocalData() {
    wisdomPosts = JSON.parse(localStorage.getItem('wisdom_posts') || '[]');
    stories = JSON.parse(localStorage.getItem('stories') || '[]');
    artwork = JSON.parse(localStorage.getItem('artwork') || '[]');
    siteConfig = JSON.parse(localStorage.getItem('site_config') || '{}');
  }

  // Save data to localStorage and optionally GitHub
  async function saveData(dataType) {
    showLoading('Saving...');
    
    try {
      let data, filename, message;
      
      switch(dataType) {
        case 'wisdom':
          data = wisdomPosts;
          filename = 'wisdom-posts.json';
          message = 'Update wisdom posts via admin panel';
          localStorage.setItem('wisdom_posts', JSON.stringify(data));
          break;
        case 'stories':
          data = stories;
          filename = 'stories.json';
          message = 'Update stories via admin panel';
          localStorage.setItem('stories', JSON.stringify(data));
          break;
        case 'artwork':
          data = artwork;
          filename = 'artwork.json';
          message = 'Update artwork via admin panel';
          localStorage.setItem('artwork', JSON.stringify(data));
          break;
        case 'config':
          data = siteConfig;
          filename = 'site-config.json';
          message = 'Update site configuration via admin panel';
          localStorage.setItem('site_config', JSON.stringify(data));
          break;
      }
      
      // Try to save to GitHub if configured
      if (window.GitHubAPI && window.GitHubAPI.getToken()) {
        try {
          await window.GitHubAPI.saveDataFile(filename, data, message);
          showAlert('Saved successfully to GitHub!', 'success');
        } catch (error) {
          showAlert('Saved locally, but GitHub sync failed: ' + error.message, 'warning');
        }
      } else {
        showAlert('Saved locally (GitHub not configured)', 'info');
      }
    } catch (error) {
      console.error('Error saving:', error);
      showAlert('Error saving: ' + error.message, 'error');
    } finally {
      hideLoading();
    }
  }

  // Export data as JSON
  function exportData(dataType) {
    let data, filename;
    
    switch(dataType) {
      case 'wisdom':
        data = wisdomPosts;
        filename = 'wisdom-posts.json';
        break;
      case 'stories':
        data = stories;
        filename = 'stories.json';
        break;
      case 'artwork':
        data = artwork;
        filename = 'artwork.json';
        break;
      case 'config':
        data = siteConfig;
        filename = 'site-config.json';
        break;
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Navigate to section
  function navigateToSection(section) {
    currentSection = section;
    
    // Update active nav
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
      link.classList.remove('active');
      if (link.dataset.section === section) {
        link.classList.add('active');
      }
    });
    
    // Show section
    document.querySelectorAll('.admin-section').forEach(sec => {
      sec.style.display = 'none';
    });
    
    const sectionEl = document.getElementById(`section-${section}`);
    if (sectionEl) {
      sectionEl.style.display = 'block';
    }
    
    // Load section data
    switch(section) {
      case 'wisdom':
        renderWisdomPosts();
        break;
      case 'stories':
        renderStories();
        break;
      case 'artwork':
        renderArtwork();
        break;
      case 'settings':
        renderSettings();
        break;
    }
  }

  // Wisdom Posts Management
  function renderWisdomPosts() {
    const container = document.getElementById('wisdom-posts-list');
    if (!container) return;
    
    if (wisdomPosts.length === 0) {
      container.innerHTML = '<p class="text-muted">No wisdom posts yet. Create your first one!</p>';
      return;
    }
    
    container.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Date</th>
            <th>Featured</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${wisdomPosts.map((post, idx) => `
            <tr>
              <td>${post.title}</td>
              <td>${post.category}</td>
              <td>${post.date}</td>
              <td>${post.featured ? '⭐' : ''}</td>
              <td>
                <button class="btn btn-secondary" onclick="AdminPanel.editWisdomPost(${idx})">Edit</button>
                <button class="btn btn-danger" onclick="AdminPanel.deleteWisdomPost(${idx})">Delete</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  function openWisdomPostEditor(index = null) {
    const isEdit = index !== null;
    const post = isEdit ? wisdomPosts[index] : {
      id: Date.now().toString(),
      title: '',
      date: new Date().toISOString().split('T')[0],
      category: 'meditation',
      content: '',
      featured: false
    };
    
    const modal = document.getElementById('wisdom-editor-modal');
    if (!modal) return;
    
    document.getElementById('wisdom-post-id').value = post.id;
    document.getElementById('wisdom-post-title').value = post.title;
    document.getElementById('wisdom-post-date').value = post.date;
    document.getElementById('wisdom-post-category').value = post.category;
    document.getElementById('wisdom-post-content').value = post.content;
    document.getElementById('wisdom-post-featured').checked = post.featured;
    
    document.getElementById('wisdom-editor-index').value = isEdit ? index : '';
    
    modal.classList.add('active');
  }

  function saveWisdomPost() {
    const index = document.getElementById('wisdom-editor-index').value;
    const isEdit = index !== '';
    
    const post = {
      id: document.getElementById('wisdom-post-id').value,
      title: document.getElementById('wisdom-post-title').value,
      date: document.getElementById('wisdom-post-date').value,
      category: document.getElementById('wisdom-post-category').value,
      content: document.getElementById('wisdom-post-content').value,
      featured: document.getElementById('wisdom-post-featured').checked
    };
    
    if (isEdit) {
      wisdomPosts[parseInt(index)] = post;
    } else {
      wisdomPosts.unshift(post);
    }
    
    saveData('wisdom');
    closeModal('wisdom-editor-modal');
    renderWisdomPosts();
  }

  function deleteWisdomPost(index) {
    if (confirm('Are you sure you want to delete this post?')) {
      wisdomPosts.splice(index, 1);
      saveData('wisdom');
      renderWisdomPosts();
    }
  }

  // Similar functions for Stories and Artwork would go here...
  // For brevity, I'll include simplified versions

  function renderStories() {
    const container = document.getElementById('stories-list');
    if (!container) return;
    
    container.innerHTML = stories.length === 0 
      ? '<p class="text-muted">No stories yet.</p>'
      : `<table class="data-table">
          <thead><tr><th>Title</th><th>Category</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            ${stories.map((story, idx) => `
              <tr>
                <td>${story.title}</td>
                <td>${story.category}</td>
                <td>${story.date}</td>
                <td><button class="btn btn-secondary" onclick="AdminPanel.editStory(${idx})">Edit</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>`;
  }

  function renderArtwork() {
    const container = document.getElementById('artwork-list');
    if (!container) return;
    
    container.innerHTML = artwork.length === 0
      ? '<p class="text-muted">No artwork yet.</p>'
      : `<div class="grid">${artwork.map((art, idx) => `
          <div class="card panel">
            <h4>${art.title}</h4>
            <p>${art.description}</p>
            <button class="btn btn-secondary" onclick="AdminPanel.editArtwork(${idx})">Edit</button>
          </div>
        `).join('')}</div>`;
  }

  function renderSettings() {
    // Populate settings form
    const githubSection = document.getElementById('github-settings');
    if (githubSection && window.GitHubAPI) {
      const { owner, repo } = window.GitHubAPI.getRepoInfo();
      const token = window.GitHubAPI.getToken();
      
      document.getElementById('github-owner').value = owner || '';
      document.getElementById('github-repo').value = repo || '';
      document.getElementById('github-token').value = token || '';
    }
  }

  function saveGitHubSettings() {
    if (!window.GitHubAPI) return;
    
    const owner = document.getElementById('github-owner').value;
    const repo = document.getElementById('github-repo').value;
    const token = document.getElementById('github-token').value;
    
    window.GitHubAPI.setRepoInfo(owner, repo);
    window.GitHubAPI.setToken(token);
    
    showAlert('GitHub settings saved', 'success');
  }

  async function testGitHubConnection() {
    if (!window.GitHubAPI) return;
    
    showLoading('Testing connection...');
    const result = await window.GitHubAPI.testConnection();
    hideLoading();
    
    showAlert(result.message, result.success ? 'success' : 'error');
  }

  // Modal helpers
  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
    }
  }

  // Initialize
  function init() {
    // Check authentication
    if (!isAuthenticated()) {
      showLoginForm();
      return;
    }
    
    // Load data
    loadData();
    
    // Setup navigation
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        navigateToSection(link.dataset.section);
      });
    });
    
    // Show dashboard by default
    navigateToSection('dashboard');
  }

  function showLoginForm() {
    document.body.innerHTML = `
      <div class="loading-overlay" style="display: flex;">
        <div class="panel" style="max-width: 400px; width: 90%;">
          <h2>Admin Login</h2>
          <form id="login-form">
            <div class="form-group">
              <label>Password</label>
              <input type="password" id="login-password" required autofocus />
              <small>Default password: esoteric2026</small>
            </div>
            <button type="submit" class="btn">Login</button>
          </form>
        </div>
      </div>
    `;
    
    document.getElementById('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = document.getElementById('login-password').value;
      
      if (await login(password)) {
        window.location.reload();
      } else {
        alert('Invalid password');
      }
    });
  }

  // Export public API
  window.AdminPanel = {
    init,
    logout,
    navigateToSection,
    openWisdomPostEditor,
    saveWisdomPost,
    deleteWisdomPost,
    editWisdomPost: (idx) => openWisdomPostEditor(idx),
    editStory: (idx) => alert('Story editor coming soon'),
    editArtwork: (idx) => alert('Artwork editor coming soon'),
    saveGitHubSettings,
    testGitHubConnection,
    exportData,
    changePassword,
    closeModal
  };

  // Auto-initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

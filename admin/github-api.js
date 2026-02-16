// GitHub API Integration for Content Persistence
(function() {
  'use strict';

  const GITHUB_API_BASE = 'https://api.github.com';
  
  // Get stored GitHub token
  function getToken() {
    return localStorage.getItem('github_token');
  }

  // Set GitHub token
  function setToken(token) {
    localStorage.setItem('github_token', token);
  }

  // Get repository info
  function getRepoInfo() {
    const owner = localStorage.getItem('github_owner') || '';
    const repo = localStorage.getItem('github_repo') || '';
    return { owner, repo };
  }

  // Set repository info
  function setRepoInfo(owner, repo) {
    localStorage.setItem('github_owner', owner);
    localStorage.setItem('github_repo', repo);
  }

  // Make GitHub API request
  async function githubRequest(endpoint, method = 'GET', data = null) {
    const token = getToken();
    if (!token) {
      throw new Error('No GitHub token configured');
    }

    const headers = {
      'Authorization': `token ${token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    };

    const options = {
      method,
      headers
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(`${GITHUB_API_BASE}${endpoint}`, options);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'GitHub API request failed');
    }

    return await response.json();
  }

  // Get file from repository
  async function getFile(path) {
    const { owner, repo } = getRepoInfo();
    if (!owner || !repo) {
      throw new Error('Repository not configured');
    }

    try {
      return await githubRequest(`/repos/${owner}/${repo}/contents/${path}`);
    } catch (error) {
      if (error.message.includes('Not Found')) {
        return null;
      }
      throw error;
    }
  }

  // Create or update file in repository
  async function saveFile(path, content, message, sha = null) {
    const { owner, repo } = getRepoInfo();
    if (!owner || !repo) {
      throw new Error('Repository not configured');
    }

    const data = {
      message,
      content: btoa(encodeURIComponent(content).replace(/%([0-9A-F]{2})/g, (match, p1) => String.fromCharCode('0x' + p1))), // Base64 encode with proper Unicode handling
      branch: 'main'
    };

    if (sha) {
      data.sha = sha; // Required for updates
    }

    return await githubRequest(
      `/repos/${owner}/${repo}/contents/${path}`,
      'PUT',
      data
    );
  }

  // Save JSON data file
  async function saveDataFile(filename, data, message) {
    const path = `esoteric-echoes/assets/data/${filename}`;
    const content = JSON.stringify(data, null, 2);
    
    // Get existing file SHA if it exists
    let sha = null;
    try {
      const existing = await getFile(path);
      if (existing) {
        sha = existing.sha;
      }
    } catch (error) {
      console.log('File does not exist yet, will create new');
    }

    return await saveFile(path, content, message, sha);
  }

  // Load JSON data file
  async function loadDataFile(filename) {
    const path = `esoteric-echoes/assets/data/${filename}`;
    const file = await getFile(path);
    
    if (!file) {
      return null;
    }

    // Decode base64 content with proper Unicode handling
    const content = decodeURIComponent(atob(file.content).split('').map(c => 
      '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    ).join(''));
    return JSON.parse(content);
  }

  // Test GitHub connection
  async function testConnection() {
    const token = getToken();
    if (!token) {
      return { success: false, message: 'No token configured' };
    }

    const { owner, repo } = getRepoInfo();
    if (!owner || !repo) {
      return { success: false, message: 'Repository not configured' };
    }

    try {
      await githubRequest(`/repos/${owner}/${repo}`);
      return { success: true, message: 'Connected successfully!' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  // Export public API
  window.GitHubAPI = {
    getToken,
    setToken,
    getRepoInfo,
    setRepoInfo,
    getFile,
    saveFile,
    saveDataFile,
    loadDataFile,
    testConnection
  };
})();

# Security

## Overview

Esoteric Echoes is a static website built entirely with client-side JavaScript. It has no server-side components, which eliminates many traditional web security concerns.

## Security Features

### Authentication
- **Admin Panel**: Protected with SHA-256 password hashing
- **Default Password**: `esoteric2026` (users are prompted to change on first use)
- **Password Storage**: Hashed passwords stored in browser localStorage
- **Session**: Simple client-side authentication flag

### Data Storage
- **GitHub API**: Uses Personal Access Tokens with `repo` scope only
- **Token Storage**: Tokens stored in browser localStorage (not committed to repo)
- **Local Fallback**: If GitHub integration not configured, data stored in localStorage
- **No Sensitive Data**: No API keys, credentials, or sensitive information in source code

### Content Security
- **XSS Prevention**: All user-generated content properly escaped before rendering
- **Markdown Parsing**: Simple custom parser, sanitizes HTML output
- **No eval()**: No use of eval() or similar dangerous functions
- **CSP Compatible**: Works with Content Security Policy headers

### CodeQL Analysis Results

The automated security scan identified 2 low-severity findings:

**Finding**: `js/incomplete-url-substring-sanitization`  
**Status**: False Positive / Accepted Risk  
**Details**: The code checks `location.hostname.endsWith('github.io')` to determine the correct base path for GitHub Pages deployment. This is safe because:
- Only used for local asset path construction
- No external requests made based on this check
- Standard pattern for GitHub Pages compatibility
- Hostname comes from browser, not user input

## Threat Model

### In Scope
✅ Client-side code injection  
✅ XSS vulnerabilities  
✅ Password security  
✅ Token exposure  

### Out of Scope
❌ Server-side vulnerabilities (no server)  
❌ Database attacks (no database)  
❌ Network layer attacks (static files only)  
❌ DDoS (handled by GitHub Pages infrastructure)

## Known Limitations

### Client-Side Authentication
The admin panel uses client-side authentication, which means:
- **Not Suitable For**: High-security scenarios, public wikis, or sites requiring strong authentication
- **Suitable For**: Personal blogs, small team sites, hobby projects
- **Mitigation**: Use GitHub Pages private repositories if needed, change default password immediately

### Token Storage
GitHub Personal Access Tokens are stored in localStorage:
- **Risk**: Accessible via JavaScript, vulnerable to XSS
- **Mitigation**: Only store minimal-scope tokens (`repo` access only)
- **Alternative**: Use manual JSON export/import without GitHub integration

## Best Practices for Users

### For Site Owners
1. **Change Default Password**: Immediately change the default admin password
2. **Limit Token Scope**: Only grant `repo` scope to GitHub tokens
3. **Use Strong Passwords**: Choose a strong, unique admin password
4. **Regular Backups**: Export JSON data regularly as backups
5. **Monitor Activity**: Check GitHub commit history for unauthorized changes

### For Developers Forking This Project
1. **Review Code**: Understand all JavaScript before deploying
2. **Update Dependencies**: Keep any future dependencies up to date
3. **Test Locally**: Test changes in a local environment first
4. **Sanitize Input**: Maintain proper input sanitization for user content
5. **Consider CSP**: Add Content Security Policy headers if hosting elsewhere

## Reporting Security Issues

If you discover a security vulnerability, please:
1. **Do Not** open a public GitHub issue
2. Contact the repository owner directly
3. Provide details about the vulnerability
4. Allow reasonable time for a fix before public disclosure

## Security Updates

This is a static site with no automatic updates. Check the repository regularly for security-related commits if you've forked the project.

## Compliance

- ✅ **WCAG 2.1 AA**: Accessibility guidelines followed
- ✅ **GDPR**: No personal data collected or stored on servers
- ✅ **Privacy**: All data stored locally or in user's GitHub account
- ℹ️ **PCI DSS**: N/A (no payment processing)
- ℹ️ **HIPAA**: N/A (not intended for healthcare data)

## Conclusion

Esoteric Echoes is designed as a personal or small-team static website. Its security model is appropriate for this use case. For high-security requirements or public-facing applications with untrusted users, consider implementing server-side authentication and a proper CMS backend.

Last Updated: February 2026

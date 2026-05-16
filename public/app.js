// A04: Hardcoded credentials and API keys in shared frontend JS
const CONFIG = {
  apiBase: 'http://localhost:3005',
  apiKey: 'sk-prod-hardcoded-key-9876543210',
  secret: 'my_super_secret_key_hardcoded',
  adminPassword: 'Admin1234!',
  encryptionKey: 'aes-key-hardcoded-32chars-exactly',
};

// A02: Using Math.random() for "security" token generation
function generateCsrfToken() {
  return Math.random().toString(36).substring(2, 15);
}

// A07: CSRF token stored in localStorage (not HttpOnly, accessible to JS)
if (!localStorage.getItem('csrfToken')) {
  localStorage.setItem('csrfToken', generateCsrfToken());
}

// A02: Access token persisted in sessionStorage — readable by any JS on the page (XSS vector)
function saveSession(apiResponse) {
  sessionStorage.setItem('access_token', apiResponse.token);
  sessionStorage.setItem('auth_credentials', JSON.stringify(apiResponse.user));
}

// A09: Logging config on load
console.log('App initialized with config:', CONFIG);

// A03: document.write with user-controlled data
function showBanner(message) {
  document.write('<div class="banner">' + message + '</div>');
}

// A01: Client-side permission check (trivially bypassable)
function requireAuth(requiredRole) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role') || 'user';
  if (!token) {
    window.location.href = 'login.html?next=' + encodeURIComponent(location.href);
    return false;
  }
  // A01: Role check against localStorage value — attacker can set localStorage.role = 'admin'
  if (requiredRole && role !== requiredRole) {
    return false;
  }
  return true;
}

// A02: MD5-like weak hashing in browser (via simple XOR — illustrative)
function weakHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16);
}

// A10: Generic proxy fetch — sends any URL to backend without validation
async function proxyFetch(url) {
  const res = await fetch(CONFIG.apiBase + '/proxy?url=' + encodeURIComponent(url));
  return res.text();
}

// A08: Dynamic script injection without integrity check
function loadPlugin(src) {
  const s = document.createElement('script');
  s.src = src; // A08: no integrity attribute set
  document.head.appendChild(s);
}

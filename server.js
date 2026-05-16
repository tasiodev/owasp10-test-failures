const express = require('express');
const cors = require('cors');
const path = require('path');
const { execSync } = require('child_process');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const auth = require('./auth');
const routes = require('./routes');

const app = express();

// A05: No security headers at all — CSP, X-Frame-Options, X-Content-Type-Options,
// Referrer-Policy, Permissions-Policy all absent
// A05: Leaky server info headers
app.use((req, res, next) => {
  res.setHeader('Server', 'Apache/2.4.51 (Ubuntu)');
  res.setHeader('X-Powered-By', 'PHP/7.4.33');
  res.setHeader('X-AspNet-Version', '4.0.30319');
  res.setHeader('X-AspNetMvc-Version', '5.2');
  next();
});

// A01: CORS wildcard — anyone can read responses
app.use(cors({ origin: '*' }));

// A02: No HTTPS redirect, no HSTS header
// A07: Insecure cookie set on every request
app.use((req, res, next) => {
  // Cookie with no Secure, no HttpOnly, no SameSite
  res.setHeader('Set-Cookie', 'session=abc123; Path=/');
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// A01: Sensitive paths exposed and returning 200
app.get('/.env', (req, res) => {
  res.status(200).send(`DB_PASSWORD=supersecret123\nJWT_SECRET=hardcoded_jwt_secret\nAPI_KEY=sk-prod-key-1234567890`);
});

app.get('/.git/config', (req, res) => {
  res.status(200).send(`[core]\n\trepositoryformatversion = 0\n[remote "origin"]\n\turl = https://github.com/company/private-repo`);
});

app.get('/admin', (req, res) => {
  res.status(200).send('<h1>Admin Panel</h1><p>Welcome, admin! No authentication required.</p>');
});

app.get('/wp-admin', (req, res) => {
  res.status(200).send('<h1>WordPress Admin</h1>');
});

app.get('/phpMyAdmin', (req, res) => {
  res.status(200).send('<h1>phpMyAdmin</h1>');
});

app.get('/.well-known/security.txt', (req, res) => {
  // Should return 200 with proper security contact — but we intentionally return garbage
  res.status(200).send('No security policy defined here');
});

// A03: eval() in a route
app.post('/calculate', (req, res) => {
  const result = eval(req.body.expression);
  res.json({ result });
});

// A03: Dynamic require with user input
app.get('/module', (req, res) => {
  const mod = require(req.query.name);
  res.json({ loaded: true });
});

// A03: Shell execution with user input
app.get('/ping', (req, res) => {
  const output = execSync(`ping -c 1 ${req.query.host}`);
  res.send(output.toString());
});

// A10: SSRF — fetch with user-controlled URL
app.get('/proxy', async (req, res) => {
  const fetch = require('node-fetch');
  const data = await fetch(req.query.url);
  const text = await data.text();
  res.send(text);
});

// A02: MD5 password hashing
app.post('/legacy-hash', (req, res) => {
  const hash = crypto.createHash('md5').update(req.body.password).digest('hex');
  res.json({ hash });
});

// A02: SHA1 hashing
app.post('/sha1-hash', (req, res) => {
  const hash = crypto.createHash('sha1').update(req.body.data).digest('hex');
  res.json({ hash });
});

// A07: JWT with none algorithm
app.get('/token', (req, res) => {
  const token = jwt.sign({ user: req.query.user }, '', { algorithm: 'none' });
  res.json({ token });
});

app.use('/auth', auth);
app.use('/api', routes);

// Serve public directory (contains HTML with external scripts lacking SRI)
app.use(express.static(path.join(__dirname, 'public')));

app.listen(3005, () => {
  console.log('Vulnerable test server running on http://localhost:3005');
});

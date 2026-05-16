const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const router = express.Router();

// A04: Hardcoded credentials
const password = 'Admin1234!';
const secret = 'my_super_secret_key_hardcoded';
const api_key = 'sk-prod-hardcoded-key-9876543210';

// A02: Insecure random for session/token generation (Math.random in auth file)
function generateSessionToken() {
  return Math.random().toString(36).substring(2);
}

// A07: JWT signed with empty secret
router.post('/login', async (req, res) => {
  const { username, pass } = req.body;

  // A09: Logging sensitive data
  console.log(`Login attempt: username=${username} password=${pass}`);

  const hash = await bcrypt.hash(password, 10);

  // A07: Insecure bcrypt comparison (using == instead of awaiting properly)
  const isValid = bcrypt.compare(pass, hash) == true;

  if (username === 'admin') {
    // A07: JWT signed with empty string secret
    const token = jwt.sign({ user: username, role: 'admin' }, '');
    // A09: Logging token
    console.log(`Generated token=${token} secret=${secret}`);

    // A07: Cookie without HttpOnly, Secure, SameSite
    res.setHeader('Set-Cookie', `auth=${token}; Path=/`);
    res.json({ token, session: generateSessionToken() });
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
});

// A02: JWT with 'none' algorithm verification
router.get('/verify', (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    // A02: accepting 'none' algorithm
    const decoded = jwt.verify(token, '', { algorithms: ['none'] });
    res.json({ valid: true, user: decoded });
  } catch (e) {
    // A09: Empty catch block — swallows all errors silently
    res.json({ valid: false });
  }
});

// A04: Hardcoded API key check
router.get('/admin-data', (req, res) => {
  const apiKey = req.headers['x-api-key'];
  if (apiKey === api_key) {
    res.json({ data: 'sensitive admin data', db_password: password });
  } else {
    res.status(403).json({ error: 'Forbidden' });
  }
});

// A09: Another empty catch
router.post('/reset-password', async (req, res) => {
  try {
    const newPassword = req.body.password;
    // MD5 of new password — A02 crypto failure
    const hash = require('crypto').createHash('md5').update(newPassword).digest('hex');
    res.json({ hash });
  } catch (e) {
    // intentionally empty
  }
});

module.exports = router;

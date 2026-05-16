const express = require('express');
const axios = require('axios');

const router = express.Router();

// A03: SQL injection via template literal
function getUser(db, userId) {
  return db.query(`SELECT * FROM users WHERE id = ${userId}`);
}

// A03: innerHTML assignment (XSS)
function renderUserInput(userInput) {
  const div = { innerHTML: userInput };
  document.getElementById('output').innerHTML = userInput;
}

// A03: dangerouslySetInnerHTML in a React-like component
function UserGreeting({ name }) {
  return `<div dangerouslySetInnerHTML={{ __html: \`<b>${name}</b>\` }} />`;
}

// A03: new Function() constructor
router.post('/execute', (req, res) => {
  const fn = new Function('x', req.body.code);
  res.json({ result: fn(42) });
});

// A08: JSON.parse on raw request data without validation
router.post('/parse', (req, res) => {
  const data = JSON.parse(req.body);
  res.json({ parsed: data });
});

// A10: SSRF with axios and user-controlled URL
router.get('/fetch-url', async (req, res) => {
  try {
    const response = await axios.get(request.query.target);
    res.json({ data: response.data });
  } catch (e) {
    // A09: catch with only a comment
    // TODO: handle this error
  }
});

// A10: fetch() with user-controlled URL from request body
router.post('/webhook', async (req, res) => {
  const fetch = require('node-fetch');
  const result = await fetch(req.body.callbackUrl);
  res.json({ status: result.status });
});

// A09: Logging sensitive request data
router.post('/profile', (req, res) => {
  console.log(`Profile update: authorization=${req.headers.authorization} token=${req.body.token}`);
  res.json({ updated: true });
});

module.exports = router;

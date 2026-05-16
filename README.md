# OWASP Top 10 — Intentionally Vulnerable Test App

> **WARNING**: This application is deliberately insecure. Use ONLY for local testing with owaspChecker. Never deploy to production or expose to the internet.

[![OWASP Score](http://localhost:3000/api/badge/cmp82qsps0000v88vj8c6i7r6?lang=en)](https://owaspchecker.app/dashboard/projects/cmp82qsps0000v88vj8c6i7r6)

## Purpose

Test target for [owaspChecker](https://github.com/tasiodev/owaspChecker). Every OWASP Top 10 category is intentionally violated so the scanner can detect all issues.

## Vulnerabilities by category

| OWASP | Violation |
|-------|-----------|
| A01 Broken Access Control | `/.env`, `/.git/config`, `/admin`, `/wp-admin`, `/phpMyAdmin` return HTTP 200; CORS wildcard |
| A02 Cryptographic Failures | No HSTS; no HTTP→HTTPS redirect; MD5/SHA-1 hashing; JWT `none` algorithm; Math.random in auth; tokens stored in `localStorage`/`sessionStorage` |
| A03 Injection | `eval()`, `new Function()`, shell injection (`execSync`), SQL via template literals, `innerHTML =` |
| A04 Insecure Design | Hardcoded passwords, secrets, API keys in source code |
| A05 Security Misconfiguration | No CSP, no X-Frame-Options, no X-Content-Type-Options; leaky `Server` and `X-Powered-By` headers |
| A06 Vulnerable Components | express@4.17.0, jsonwebtoken@8.5.1, axios@1.5.0, lodash@4.17.20, node-fetch@2.6.6 |
| A07 Auth Failures | Cookies without HttpOnly/Secure/SameSite; JWT signed with empty secret; insecure bcrypt comparison |
| A08 Software Integrity | External CDN scripts without SRI; `JSON.parse(req.body)` without validation |
| A09 Logging & Monitoring | `console.log(password)`, `console.log(token)`; empty catch blocks |
| A10 SSRF | `fetch(req.query.url)`, `axios.get(request.query.target)` |

## Running locally

```bash
npm install
npm start
# Server starts on http://localhost:3001
```

## Scan with owaspChecker

1. Add `localhost:3005` as a website in owaspChecker
2. Skip domain verification (localhost)
3. Run passive scan → expect failures on A01, A02, A05, A07
4. Run full scan with GitHub repo → expect failures on all 10 categories

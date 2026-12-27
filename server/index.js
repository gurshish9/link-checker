const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const TIMEOUT_MS = 8000;

function isValidUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

async function checkUrl(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LinkChecker/1.0)'
      }
    });

    clearTimeout(timeout);

    const code = response.status;

    if (code >= 200 && code < 300) {
      return { status: 'working', code, message: 'OK' };
    }
    if (code === 401 || code === 403) {
      return { status: 'restricted', code, message: 'Requires login / Access denied' };
    }
    if (code === 404) {
      return { status: 'broken', code, message: 'Not Found' };
    }
    if (code >= 300 && code < 400) {
      return { status: 'redirect', code, message: 'Redirect not followed' };
    }
    return { status: 'broken', code, message: `HTTP Error ${code}` };
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      return { status: 'timeout', code: null, message: `No response within ${TIMEOUT_MS / 1000}s` };
    }
    return { status: 'failed', code: null, message: err.message || 'Network error / DNS failure' };
  }
}

app.post('/check', async (req, res) => {
  const { urls } = req.body;

  if (!Array.isArray(urls)) {
    return res.status(400).json({ error: 'urls must be an array' });
  }

  const seen = new Set();
  const results = [];
  let duplicatesSkipped = 0;

  for (const raw of urls) {
    const trimmed = String(raw).trim();
    if (!trimmed) continue;

    if (seen.has(trimmed)) {
      duplicatesSkipped++;
      continue;
    }
    seen.add(trimmed);

    if (!isValidUrl(trimmed)) {
      results.push({
        url: trimmed,
        status: 'invalid',
        code: null,
        message: 'Not a valid HTTP/HTTPS URL'
      });
      continue;
    }

    const result = await checkUrl(trimmed);
    results.push({ url: trimmed, ...result });
  }

  const summary = {
    total: results.length,
    working: results.filter(r => r.status === 'working').length,
    broken: results.filter(r => r.status === 'broken' || r.status === 'failed').length,
    invalid: results.filter(r => r.status === 'invalid').length,
    timeout: results.filter(r => r.status === 'timeout').length,
    restricted: results.filter(r => r.status === 'restricted').length,
    duplicatesSkipped
  };

  res.json({ summary, results });
});

app.listen(3001, () => {
  console.log('Link checker backend running on http://localhost:3001');
});
function sendHtml(res, status, html, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', ...headers });
  res.end(html);
}

function sendJson(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;
    let tooLarge = false;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 10 * 1024) {
        tooLarge = true;
        return;
      }
      body += chunk;
    });

    req.on('end', () => {
      if (tooLarge) {
        const err = new Error('Request body is larger than 10 KB');
        err.status = 413;
        reject(err);
      } else {
        resolve(body);
      }
    });

    req.on('error', reject);
  });
}

function parseQuery(text) {
  return Object.fromEntries(new URLSearchParams(text));
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = { sendHtml, sendJson, readBody, parseQuery, escapeHtml };
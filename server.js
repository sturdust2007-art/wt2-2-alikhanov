const http = require('http');
const fs = require('fs/promises');
const path = require('path');
const { calculate, factors } = require('./lib/calculator');
const { validate } = require('./lib/validate');
const storage = require('./lib/storage');
const { sendHtml, sendJson, readBody, parseQuery, escapeHtml } = require('./lib/http-utils');

const PORT = process.env.PORT || 3000;

function page(title, content) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header>
    <span class="brand">Meal Planner</span>
    <nav>
      <a href="/">Calculator</a>
      <a href="/about">About</a>
    </nav>
  </header>
  <main>
    <div class="card">
      ${content}
    </div>
  </main>
  <footer>Alizhan Alikhanov · 253757</footer>
</body>
</html>`;
}

async function formPage(input = {}, errors = {}) {
  const html = await fs.readFile(path.join(__dirname, 'public', 'index.html'), 'utf8');

  let errorList = '';
  if (Object.keys(errors).length > 0) {
    const items = Object.values(errors).map((e) => `<li>${escapeHtml(e)}</li>`).join('');
    errorList = `<ul class="errors">${items}</ul>`;
  }

  const data = {
    errors: errorList,
    age: escapeHtml(input.age),
    weight: escapeHtml(input.weight),
    height: escapeHtml(input.height),
    male: input.sex === 'male' ? 'selected' : '',
    female: input.sex === 'female' ? 'selected' : ''
  };
  for (const level of Object.keys(factors)) {
    data[level] = input.activity === level ? 'selected' : '';
  }

  return html.replace(/{{(\w+)}}/g, (match, key) => data[key] || '');
}

function resultPage(input, result, history) {
  const rows = history.map((r) => `
        <tr>
          <td>${new Date(r.createdAt).toLocaleString('en-GB')}</td>
          <td>${escapeHtml(r.input.sex)}, ${r.input.age} y, ${r.input.weight} kg, ${r.input.height} cm, ${escapeHtml(r.input.activity)}</td>
          <td>${r.result.dailyNeed} kcal</td>
        </tr>`).join('');

  return page('Result', `
      <p class="tag">Result</p>
      <h1>${result.dailyNeed} kcal per day</h1>
      <p>${input.sex}, ${input.age} years, ${input.weight} kg, ${input.height} cm, activity: ${input.activity}</p>
      <p>BMR (calories at rest): ${result.bmr} kcal</p>
      <div class="goals">
        <div class="goal lose">Lose weight<b>${result.lose}</b>kcal (-15%)</div>
        <div class="goal keep">Keep weight<b>${result.keep}</b>kcal</div>
        <div class="goal gain">Gain weight<b>${result.gain}</b>kcal (+10%)</div>
      </div>
      <p><a href="/">Calculate again</a> · <a href="#history">Last 10 calculations</a></p>
      <h2 id="history">Last 10 calculations</h2>
      <table>
        <tr><th>Date</th><th>Input</th><th>Daily need</th></tr>
        ${rows}
      </table>`);
}

function sendError(res, isApi, status, message, headers = {}) {
  if (isApi) {
    sendJson(res, status, { error: message }, headers);
  } else {
    sendHtml(res, status, page(status + ' ' + message, `
      <h1>${status}</h1>
      <p>${message}</p>
      <p><a href="/">Back to the calculator</a></p>`), headers);
  }
}

async function home(req, res) {
  sendHtml(res, 200, await formPage());
}

async function css(req, res) {
  const text = await fs.readFile(path.join(__dirname, 'public', 'style.css'), 'utf8');
  res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
  res.end(text);
}

async function calculateForm(req, res) {
  const body = await readBody(req);
  const input = parseQuery(body);
  const check = validate(input);

  if (!check.ok) {
    sendHtml(res, 400, await formPage(input, check.errors));
    return;
  }

  const result = calculate(check.values);
  await storage.addRecord(check.values, result);
  const history = await storage.getLast(10);
  sendHtml(res, 200, resultPage(check.values, result, history));
}

async function calculateApi(req, res, url) {
  const check = validate(parseQuery(url.search));

  if (!check.ok) {
    sendJson(res, 400, { error: 'ValidationError', details: check.errors });
    return;
  }

  const result = calculate(check.values);
  const record = await storage.addRecord(check.values, result);
  sendJson(res, 200, { input: check.values, result: result, calculatedAt: record.createdAt });
}

async function getHistory(req, res, url) {
  const text = url.searchParams.get('limit') || '20';
  const limit = Number(text);

  if (!/^\d+$/.test(text) || limit < 1 || limit > 100) {
    sendJson(res, 400, { error: 'ValidationError', details: { limit: 'Limit must be between 1 and 100' } });
    return;
  }

  sendJson(res, 200, await storage.getLast(limit));
}

async function deleteHistory(req, res) {
  await storage.clearHistory();
  res.writeHead(204);
  res.end();
}

function about(req, res) {
  sendHtml(res, 200, page('About', `
      <p class="tag">About</p>
      <h1>Alizhan Alikhanov</h1>
      <p>Student ID: 253757</p>
      <p>Variant 2: Recipe Book and Meal Planner</p>
      <p>Assignment 1: daily calorie calculator on plain Node.js</p>`));
}

const routes = new Map([
  ['GET /', home],
  ['GET /style.css', css],
  ['POST /calculate', calculateForm],
  ['GET /api/calculate', calculateApi],
  ['GET /api/history', getHistory],
  ['DELETE /api/history', deleteHistory],
  ['GET /about', about]
]);

const server = http.createServer(async (req, res) => {
  const start = performance.now();
  res.on('finish', () => {
    const ms = (performance.now() - start).toFixed(1);
    console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${ms}ms`);
  });

  const url = new URL(req.url, 'http://localhost');
  const isApi = url.pathname.startsWith('/api/');
  const handler = routes.get(req.method + ' ' + url.pathname);

  try {
    if (handler) {
      await handler(req, res, url);
      return;
    }

    const allowed = [];
    for (const key of routes.keys()) {
      const [method, route] = key.split(' ');
      if (route === url.pathname) {
        allowed.push(method);
      }
    }

    if (allowed.length > 0) {
      sendError(res, isApi, 405, 'Method Not Allowed', { Allow: allowed.join(', ') });
    } else {
      sendError(res, isApi, 404, 'Not Found');
    }
  } catch (err) {
    if (res.headersSent) {
      return;
    }
    if (err.status === 413) {
      sendError(res, isApi, 413, 'Request body is larger than 10 KB');
      return;
    }
    console.error(err);
    sendError(res, isApi, 500, 'Something went wrong on the server');
  }
});

storage.init().then(() => {
  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
});
const fs = require('node:fs');
const path = require('node:path');
const functions = require('@google-cloud/functions-framework');
const express = require('express');

const publicDir = path.join(__dirname, 'public');
const pages = ['/', '/team', '/privacy-policy', '/terms-of-service'];

const app = express();
app.disable('x-powered-by');

// Vite puts a content hash in every file name under /assets, so those never change.
app.use('/assets', express.static(path.join(publicDir, 'assets'), { immutable: true, maxAge: '1y' }));
app.use(express.static(publicDir, { index: false, maxAge: '1h' }));

// Toptal checks this page for its badge code and may not run JavaScript, so the badge is also in the HTML we send.
// React replaces it with the full profile as soon as it loads.
app.get('/team/abhijith-v-k', (req, res) => {
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  const badge = fs.readFileSync(path.join(__dirname, 'toptal-badge.html'), 'utf8');
  res.set('Cache-Control', 'no-cache');
  res.type('html').send(html.replace('<div id="root"></div>', () => `<div id="root"><main class="text-page"><h1>Abhijith V K</h1>${badge}</main></div>`));
});

// The React router draws these pages in the browser, so each one gets index.html.
app.get(pages, (req, res) => {
  res.set('Cache-Control', 'no-cache');
  // Google resets file dates and index.html rarely changes size, so the default ETag would keep returning visitors on an old version.
  res.sendFile(path.join(publicDir, 'index.html'), { etag: false, lastModified: false });
});

app.use((req, res) => res.status(404).type('text').send('Not found'));

functions.http('site', app);

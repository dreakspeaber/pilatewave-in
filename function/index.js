const path = require('node:path');
const functions = require('@google-cloud/functions-framework');
const express = require('express');

const publicDir = path.join(__dirname, 'public');
const pages = ['/', '/team', '/team/abhijith-v-k', '/privacy-policy', '/terms-of-service'];

const app = express();
app.disable('x-powered-by');

// Vite puts a content hash in every file name under /assets, so those never change.
app.use('/assets', express.static(path.join(publicDir, 'assets'), { immutable: true, maxAge: '1y' }));
app.use(express.static(publicDir, { index: false, maxAge: '1h' }));

// The React router draws these pages in the browser, so each one gets index.html.
app.get(pages, (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.use((req, res) => res.status(404).type('text').send('Not found'));

functions.http('site', app);

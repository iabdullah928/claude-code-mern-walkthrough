const express = require('express');
const cors = require('cors');
const notesRouter = require('./routes/notes');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/notes', notesRouter);

  app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

  // Central error handler: validation problems are the client's fault (400),
  // everything else is ours (500).
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ error: `Invalid value for ${err.path}` });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Malformed JSON body' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

module.exports = { createApp };

const express = require('express');
const createNombresRouter = require('./nombres');

function createApp() {
  const app = express();

  app.use(express.json());

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/nombres', createNombresRouter());

  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'El JSON enviado no es válido' });
    }
    next(err);
  });

  return app;
}

module.exports = createApp;

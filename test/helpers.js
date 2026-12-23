const createApp = require('../src/app');

// Levanta una app nueva en un puerto libre y la cierra al terminar el test.
async function iniciarApp(t) {
  const server = createApp().listen(0);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });

  const base = `http://localhost:${server.address().port}`;
  return async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined || typeof body === 'string' ? body : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  };
}

module.exports = iniciarApp;

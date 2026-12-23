const test = require('node:test');
const assert = require('node:assert/strict');
const iniciarApp = require('./helpers');

test('GET /health responde ok', async (t) => {
  const request = await iniciarApp(t);
  assert.deepEqual(await request('GET', '/health'), { status: 200, body: { status: 'ok' } });
});

const test = require('node:test');
const assert = require('node:assert/strict');
const iniciarApp = require('./helpers');

test('la lista empieza vacía', async (t) => {
  const request = await iniciarApp(t);
  assert.deepEqual(await request('GET', '/nombres'), { status: 200, body: [] });
});

test('crea un nombre, sin espacios sobrantes, y permite leerlo', async (t) => {
  const request = await iniciarApp(t);
  const ana = { id: 1, nombre: 'Ana' };
  assert.deepEqual(await request('POST', '/nombres', { nombre: ' Ana ' }), { status: 201, body: ana });
  assert.deepEqual(await request('GET', '/nombres/1'), { status: 200, body: ana });
  assert.deepEqual(await request('GET', '/nombres'), { status: 200, body: [ana] });
});

test('actualiza solo el nombre indicado', async (t) => {
  const request = await iniciarApp(t);
  await request('POST', '/nombres', { nombre: 'Ana' });
  await request('POST', '/nombres', { nombre: 'Luis' });
  const res = await request('PUT', '/nombres/1', { nombre: 'Eva' });
  assert.deepEqual(res, { status: 200, body: { id: 1, nombre: 'Eva' } });
  assert.deepEqual((await request('GET', '/nombres')).body, [
    { id: 1, nombre: 'Eva' },
    { id: 2, nombre: 'Luis' },
  ]);
});

test('elimina un nombre y no reutiliza su id', async (t) => {
  const request = await iniciarApp(t);
  await request('POST', '/nombres', { nombre: 'Ana' });
  assert.deepEqual(await request('DELETE', '/nombres/1'), { status: 204, body: null });
  assert.equal((await request('GET', '/nombres/1')).status, 404);
  assert.equal((await request('POST', '/nombres', { nombre: 'Luis' })).body.id, 2);
});

test('rechaza nombres inválidos al crear y al actualizar', async (t) => {
  const request = await iniciarApp(t);
  await request('POST', '/nombres', { nombre: 'Ana' });
  for (const body of [undefined, {}, { nombre: '   ' }, { nombre: 123 }]) {
    assert.equal((await request('POST', '/nombres', body)).status, 400);
    assert.equal((await request('PUT', '/nombres/1', body)).status, 400);
  }
  assert.deepEqual((await request('GET', '/nombres')).body, [{ id: 1, nombre: 'Ana' }]);
});

test('rechaza un JSON mal formado', async (t) => {
  const request = await iniciarApp(t);
  assert.equal((await request('POST', '/nombres', '{mal')).status, 400);
});

test('responde 404 si el id no existe', async (t) => {
  const request = await iniciarApp(t);
  assert.equal((await request('GET', '/nombres/99')).status, 404);
  assert.equal((await request('PUT', '/nombres/99', { nombre: 'Ana' })).status, 404);
  assert.equal((await request('DELETE', '/nombres/99')).status, 404);
  assert.equal((await request('GET', '/nombres/abc')).status, 404);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const iniciarApp = require('./helpers');

const ana = { nombre: 'Ana', correo: 'ana@example.com' };
const luis = { nombre: 'Luis', correo: 'luis@example.com' };
const eva = { nombre: 'Eva', correo: 'eva@example.com' };

test('la lista empieza vacía', async (t) => {
  const request = await iniciarApp(t);
  assert.deepEqual(await request('GET', '/nombres'), { status: 200, body: [] });
});

test('crea un registro, sin espacios sobrantes, y permite leerlo', async (t) => {
  const request = await iniciarApp(t);
  const creado = { id: 1, ...ana };
  const res = await request('POST', '/nombres', { nombre: ' Ana ', correo: ' ana@example.com ' });
  assert.deepEqual(res, { status: 201, body: creado });
  assert.deepEqual(await request('GET', '/nombres/1'), { status: 200, body: creado });
  assert.deepEqual(await request('GET', '/nombres'), { status: 200, body: [creado] });
});

test('actualiza nombre y correo solo del registro indicado', async (t) => {
  const request = await iniciarApp(t);
  await request('POST', '/nombres', ana);
  await request('POST', '/nombres', luis);
  const res = await request('PUT', '/nombres/1', eva);
  assert.deepEqual(res, { status: 200, body: { id: 1, ...eva } });
  assert.deepEqual((await request('GET', '/nombres')).body, [
    { id: 1, ...eva },
    { id: 2, ...luis },
  ]);
});

test('elimina un registro y no reutiliza su id', async (t) => {
  const request = await iniciarApp(t);
  await request('POST', '/nombres', ana);
  assert.deepEqual(await request('DELETE', '/nombres/1'), { status: 204, body: null });
  assert.equal((await request('GET', '/nombres/1')).status, 404);
  assert.equal((await request('POST', '/nombres', luis)).body.id, 2);
});

async function verificarRechazo(t, bodies, error) {
  const request = await iniciarApp(t);
  await request('POST', '/nombres', ana);
  for (const body of bodies) {
    assert.deepEqual(await request('POST', '/nombres', body), { status: 400, body: { error } });
    assert.deepEqual(await request('PUT', '/nombres/1', body), { status: 400, body: { error } });
  }
  assert.deepEqual((await request('GET', '/nombres')).body, [{ id: 1, ...ana }]);
}

test('rechaza nombres inválidos al crear y al actualizar', async (t) => {
  const { correo } = eva;
  await verificarRechazo(
    t,
    [undefined, { correo }, { nombre: '   ', correo }, { nombre: 123, correo }],
    'El campo "nombre" es obligatorio',
  );
});

test('rechaza un correo faltante al crear y al actualizar', async (t) => {
  const { nombre } = eva;
  await verificarRechazo(
    t,
    [{ nombre }, { nombre, correo: '   ' }, { nombre, correo: 123 }],
    'El campo "correo" es obligatorio',
  );
});

test('rechaza correos con formato inválido al crear y al actualizar', async (t) => {
  const correos = ['eva', 'eva@', '@example.com', 'eva@example', 'eva@example.', 'e va@example.com', 'eva@@example.com'];
  await verificarRechazo(
    t,
    correos.map((correo) => ({ nombre: 'Eva', correo })),
    'El campo "correo" no tiene un formato válido',
  );
});

test('rechaza un JSON mal formado', async (t) => {
  const request = await iniciarApp(t);
  assert.equal((await request('POST', '/nombres', '{mal')).status, 400);
});

test('responde 404 si el id no existe', async (t) => {
  const request = await iniciarApp(t);
  assert.equal((await request('GET', '/nombres/99')).status, 404);
  assert.equal((await request('PUT', '/nombres/99', ana)).status, 404);
  assert.equal((await request('DELETE', '/nombres/99')).status, 404);
  assert.equal((await request('GET', '/nombres/abc')).status, 404);
});

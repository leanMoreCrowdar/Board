const express = require('express');

function validarNombre(req, res, next) {
  const nombre = req.body?.nombre;
  if (typeof nombre !== 'string' || nombre.trim() === '') {
    return res.status(400).json({ error: 'El campo "nombre" es obligatorio' });
  }
  req.nombre = nombre.trim();
  next();
}

// Los datos viven en memoria: se pierden al reiniciar el servidor.
function createNombresRouter() {
  const router = express.Router();
  const nombres = new Map();
  let proximoId = 1;

  router.param('id', (req, res, next, id) => {
    req.registro = nombres.get(Number(id));
    if (!req.registro) {
      return res.status(404).json({ error: 'Nombre no encontrado' });
    }
    next();
  });

  router.get('/', (req, res) => {
    res.json([...nombres.values()]);
  });

  router.get('/:id', (req, res) => {
    res.json(req.registro);
  });

  router.post('/', validarNombre, (req, res) => {
    const registro = { id: proximoId++, nombre: req.nombre };
    nombres.set(registro.id, registro);
    res.status(201).json(registro);
  });

  router.put('/:id', validarNombre, (req, res) => {
    req.registro.nombre = req.nombre;
    res.json(req.registro);
  });

  router.delete('/:id', (req, res) => {
    nombres.delete(req.registro.id);
    res.status(204).end();
  });

  return router;
}

module.exports = createNombresRouter;

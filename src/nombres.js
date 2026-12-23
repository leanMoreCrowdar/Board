const express = require('express');

const FORMATO_CORREO = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

function validarDatos(req, res, next) {
  const { nombre, correo } = req.body ?? {};
  if (typeof nombre !== 'string' || nombre.trim() === '') {
    return res.status(400).json({ error: 'El campo "nombre" es obligatorio' });
  }
  if (typeof correo !== 'string' || correo.trim() === '') {
    return res.status(400).json({ error: 'El campo "correo" es obligatorio' });
  }
  if (!FORMATO_CORREO.test(correo.trim())) {
    return res.status(400).json({ error: 'El campo "correo" no tiene un formato válido' });
  }
  req.datos = { nombre: nombre.trim(), correo: correo.trim() };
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

  router.post('/', validarDatos, (req, res) => {
    const registro = { id: proximoId++, ...req.datos };
    nombres.set(registro.id, registro);
    res.status(201).json(registro);
  });

  router.put('/:id', validarDatos, (req, res) => {
    Object.assign(req.registro, req.datos);
    res.json(req.registro);
  });

  router.delete('/:id', (req, res) => {
    nombres.delete(req.registro.id);
    res.status(204).end();
  });

  return router;
}

module.exports = createNombresRouter;

const createApp = require('./app');

const port = process.env.PORT || 3000;

createApp().listen(port, (error) => {
  if (error) throw error;
  console.log(`Servidor escuchando en http://localhost:${port}`);
});

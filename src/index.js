const express = require('express');
const http = require('http');
const { setupSocket } = require('./socket');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;
const routes = require('./routes');

app.use(cors());

// Servidor HTTP
require('dotenv').config();
app.use(express.json());
app.use('/api', routes);

// Instancia de Socket.IO
const server = http.createServer(app);
setupSocket(server);

// Iniciar servidor
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT} 🚀`);
});
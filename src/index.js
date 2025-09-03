const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const axios = require('axios');
const { randomUUID } = require('crypto');

const app = express();
app.use(cors());

// Servidor HTTP
const server = http.createServer(app);

// Instancia de Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*', // ⚠️ en producción restringe al dominio de tu frontend
    methods: ['GET', 'POST'],
  },
});
const clients = new Map();
const agents  = new Map();
const rooms   = new Map();

// Middleware de validación de token
io.use(async (socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.headers?.token;
  const type  = socket.handshake.auth?.type  || socket.handshake.headers?.type;

  if (!token) {
    // Testing Only
    socket.user ={
      nombre: randomUUID(),
      email: randomUUID() + "@axxis-systems.net"
    }
    socket.type = 'client';
    return next()
    //return next(new Error("Token requerido"));
  }
  socket.type = type;
  try {
    // Aquí validamos el token contra el backend de clientes
    const response = await axios.post("https://sisos-api.axxis-systems.net/api/cmd", {
      cmd: 'GetCurrentUser'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.data.ok) {
      socket.user = response.data.outData; // Ej: { id, name, role }
      return next();
    } else {
      return next(new Error("Token inválido"));
    }
  } catch (err) {
    console.error("Error validando token:", err.message);
    return next(new Error("Error en validación"));
  }
});

// Manejo de sockets
io.on('connection', (socket) => {
  const user = socket.user;
  if(socket.type === 'client'){
    clients.set(user.email, user);
  }else{
    agents.set(user.email, user);
  }
  socket.join(user.email);
  const result = getActiveUsers();
  io.emit('activeUsers', result)
  console.log(`✅ Usuario conectado: ${user.nombre} (${user.email}) - Tipo: ${socket.type}`);
  
  socket.on('joinRoom', () => {
    const newRoom = `room_${ user.email }`;
    rooms.set(newRoom, user);
    socket.join(newRoom);
    console.log(`👤 Cliente ${user.nombre} entró a ${newRoom}`);
    // Notificar SOLO al cliente que se unió
    socket.emit('joinRoom', newRoom );
    // 🔔 Notificar a TODOS los agentes conectados que hay una nueva sala
    const roomsData = Array.from(rooms, ([name, value]) => ({ 
      type: 'client',
      room: name, 
      email: value.email, 
      name: value.nombre 
    }));
    io.emit('rooms', roomsData);
  });

  socket.on('joinToClientRoom', clientEmail =>{
    const clientRoom = `room_${ clientEmail }`;
    socket.join(clientRoom);
    console.log(`🎧 Agente ${user.nombre} se unió a ${clientRoom}`);
    socket.emit('joinToClientRoom', clientRoom);
  });

  socket.on('rooms', () => {
    let data = Array.from(rooms, ([name, value]) => ({ room: name, email: value.email, name: value.nombre }));
    socket.emit('rooms', data);
  });

  socket.on('activeUsers', () => {
    const result = getActiveUsers();
    socket.emit('activeUsers', result);
  });

  socket.on('message', ({ room, msg}) => {
    console.log(`📩 Mensaje de ${user.nombre}: ${msg}`);
    io.to(room).emit('message', { from: socket.user.email, fromName: socket.user.nombre, msg, date: new Date() });
  });
  
  socket.on('privateMessage', ({ clientId, msg })=> {
    const payload = { from: socket.user.email, fromName: socket.user.nombre, destination: clientId, msg, date: new Date() };
    socket.to(clientId).emit('privateMessage', payload);
    socket.emit('privateMessage', payload);
  });

  function getActiveUsers(){
    try {
      const activeClients = Array.from(clients, ([name, value]) => ({ email:name,name: value.nombre }))
      const activeAgents  = Array.from(agents, ([name, value]) => ({ email:name,name: value.nombre }))
      return { clients: activeClients, agents: activeAgents };
    } catch (error) {
      return { clients: [], agents: [] };
    }
  }

  socket.on('disconnect', () => {
    clients.delete(socket.user.email);
    agents.delete(socket.user.email);
    console.log(`❌ Usuario desconectado: ${socket.user.nombre}`);
    const result = getActiveUsers();
    io.emit('activeUsers', result);
  });
});

// Endpoint de prueba
app.get('/', (_, res) => {
  res.send('Servidor de chat funcionando 🚀');
});

// Iniciar servidor
const PORT = 4000;
server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

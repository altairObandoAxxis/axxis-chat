const { Server } = require("socket.io");
const { validateToken } = require("./services/tokenService");
const { randomUUID } = require("crypto");

function setupSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  const clients = new Map();
  const agents = new Map();
  const rooms = new Map();

  io.use(async (socket, next) => {
    const token =
      socket.handshake.auth?.token || socket.handshake.headers?.token || socket.handshake.query?.token;
      const type = socket.handshake.auth?.type || socket.handshake.headers?.type || "client";

    if (!token) {
      socket.user = {
        nombre: randomUUID(),
        email: randomUUID() + "@axxis-systems.net",
      };
      socket.type = "client";
      return next();
    }
    socket.type = type;
    const user = await validateToken(token);
    if (user) {
      socket.user = user;
      return next();
    } else {
      return next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const user = socket.user;
    if (socket.type === "client") {
      clients.set(user.email, user);
    } else {
      agents.set(user.email, user);
    }
    socket.join(user.email);
    io.emit("activeUsers", getActiveUsers());
    console.log(
      `✅ User connected: ${user.nombre} (${user.email}) - Type: ${socket.type}`
    );

    socket.on("joinRoom", () => {
      const newRoom = `room_${user.email}`;
      rooms.set(newRoom, user);
      socket.join(newRoom);
      socket.emit("joinRoom", newRoom);
      const roomsData = Array.from(rooms, ([name, value]) => ({
        type: "client",
        room: name,
        email: value.email,
        name: value.nombre,
      }));
      io.emit("rooms", roomsData);
      console.log(`👤 Client ${user.nombre} joined ${newRoom}`);
    });

    socket.on("joinToClientRoom", (clientEmail) => {
      const clientRoom = `room_${clientEmail}`;
      socket.join(clientRoom);
      socket.emit("joinToClientRoom", clientRoom);
      console.log(`🎧 Agent ${user.nombre} joined ${clientRoom}`);
    });

    socket.on("rooms", () => {
      let data = Array.from(rooms, ([name, value]) => ({
        room: name,
        email: value.email,
        name: value.nombre,
      }));
      socket.emit("rooms", data);
    });

    socket.on("activeUsers", () => {
      socket.emit("activeUsers", getActiveUsers());
    });

    socket.on("message", ({ room, msg }) => {
      io.to(room).emit("message", {
        from: socket.user.email,
        fromName: socket.user.nombre,
        msg,
        date: new Date(),
      });
      console.log(`📩 Message from ${user.nombre}: ${msg}`);
    });

    socket.on("privateMessage", ({ clientId, msg }) => {
      const payload = {
        from: socket.user.email,
        fromName: socket.user.nombre,
        destination: clientId,
        msg,
        date: new Date(),
      };
      socket.to(clientId).emit("privateMessage", payload);
      socket.emit("privateMessage", payload);
    });

    socket.on("disconnect", () => {
      clients.delete(socket.user.email);
      agents.delete(socket.user.email);
      io.emit("activeUsers", getActiveUsers());
      console.log(`❌ User disconnected: ${socket.user.nombre}`);
    });

    function getActiveUsers() {
      try {
        const activeClients = Array.from(clients, ([name, value]) => ({
          email: name,
          name: value.nombre,
        }));
        const activeAgents = Array.from(agents, ([name, value]) => ({
          email: name,
          name: value.nombre,
        }));
        return { clients: activeClients, agents: activeAgents };
      } catch (error) {
        return { clients: [], agents: [] };
      }
    }
  });
}

module.exports = { setupSocket };

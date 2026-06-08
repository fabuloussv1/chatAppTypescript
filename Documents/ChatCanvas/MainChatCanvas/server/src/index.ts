import express from "express";

import http from "http";

import { Server } from "socket.io";

import cors from "cors";

const app = express();

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// SOCKET CONNECTION
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("send_message", (data) => {
//   console.log("Message received:", data);

  socket.to(data.room).emit("receive_message", data);
})
socket.on("typing", (room: string) => {
  socket.to(room).emit("user_typing");
});

socket.on("stop_typing", (room: string) => {
  socket.to(room).emit("user_stop_typing");
});
  // DRAW EVENT
  socket.on("draw", (data) => {
    socket.broadcast.emit("receive_draw", data);
  });
  socket.on("join_room", (room) => {
  socket.join(room);
  console.log(`User joined room: ${room}`);
});
  // CLEAR BOARD
  socket.on("clear_canvas", () => {
    io.emit("clear_canvas");
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

server.listen(3001, () => {
  console.log("Server running on port 3001");
});
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { setupSocketHandlers } from './socket/socketHandler';
import { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from './types';

const app = express();
const server = http.createServer(app);

// Prod-Ready CORS
app.use(cors({
  origin: "*",
  methods: ["GET", "POST"]
}));

const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(server, {
  cors: {
    origin: "*", // Critical for Hugging Face / Vercel communication
    methods: ["GET", "POST"],
    credentials: true
  }
});

setupSocketHandlers(io);

// Hugging Face expects port 7860
const PORT = process.env.PORT || 7860;

server.listen(PORT, () => {
  console.log(`🚀 Game Server is running on port ${PORT}`);
});
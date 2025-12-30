"use client";

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { ClientToServerEvents, ServerToClientEvents } from '@/types';

const getSocketUrl = () => {
  if (typeof window !== 'undefined') {
    // If we're in production (not localhost), use the current origin
    if (!window.location.hostname.includes('localhost')) {
      return window.location.origin;
    }
  }
  return process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:7860';
};

const SOCKET_URL = getSocketUrl();

export const useSocket = () => {
  const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!socketRef.current) {
      console.log(`Connecting to Socket Server: ${SOCKET_URL}`);
      socketRef.current = io(SOCKET_URL, {
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        autoConnect: true,
        transports: ["websocket"],
      });

      socketRef.current.on('connect', () => {
        setIsConnected(true);
        console.log('✅ Connected to Game Server:', socketRef.current?.id);
      });

      socketRef.current.on('disconnect', () => {
        setIsConnected(false);
        console.log('❌ Disconnected from Game Server');
      });

      socketRef.current.on('connect_error', (err) => {
        console.error('Connection Error:', err);
      });
    }

    return () => {
      // socketRef.current?.disconnect();
    };
  }, []);

  return { socket: socketRef.current, isConnected, serverUrl: SOCKET_URL };
};
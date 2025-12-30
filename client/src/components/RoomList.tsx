"use client";

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Lock, Globe, ArrowRight, Plus } from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';
import { Room } from '@/types';
import GameButton from './ui/GameButton';

interface RoomListProps {
  onJoin: (roomId: string) => void;
}

export default function RoomList({ onJoin }: RoomListProps) {
  const { socket } = useSocket();
  const [rooms, setRooms] = useState<Room[]>([]);

  useEffect(() => {
    if (!socket) return;

    socket.on('room_list_update', (updatedRooms: Room[]) => {
      console.log("Rooms Received:", updatedRooms);
      setRooms(updatedRooms);
    });

    socket.emit('get_rooms');

    return () => {
      socket.off('room_list_update');
    };
  }, [socket]);

  if (!rooms || rooms.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative flex flex-col items-center justify-center py-20 bg-white/5 rounded-[3rem] border border-white/10 overflow-hidden"
      >
        <Globe size={300} className="absolute text-white/[0.02] -bottom-20 -right-20 pointer-events-none rotate-12" />
        
        <div className="relative z-10 flex flex-col items-center text-center gap-6">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-2">
                <Globe size={40} className="text-white/20" />
            </div>
            <div>
                <h3 className="text-2xl font-display font-bold text-white mb-2">No Active Missions</h3>
                <p className="text-white/40 max-w-[200px]">The satellite network is quiet. Be the first to establish a signal.</p>
            </div>
            
            <button 
                onClick={() => window.location.reload()} // Quick hack to go back to create via reload or we could pass a prop
                className="mt-4 flex items-center gap-2 bg-white text-space-950 px-8 py-4 rounded-2xl font-black hover:scale-105 transition-all shadow-xl"
            >
                <Plus size={20} strokeWidth={3} /> CREATE THE FIRST ROOM
            </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <AnimatePresence>
        {rooms.map((room, idx) => (
          <motion.div
            key={room.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="group bg-space-800/50 backdrop-blur-md border border-white/5 rounded-[2rem] p-6 hover:border-neon-cyan/50 hover:bg-space-800 transition-all cursor-pointer relative overflow-hidden"
            onClick={() => onJoin(room.id)}
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                {room.isPublic ? <Globe size={60} /> : <Lock size={60} />}
            </div>

            <div className="relative z-10 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${room.status === 'PLAYING' ? 'bg-neon-danger shadow-[0_0_10px_#ef4444]' : 'bg-neon-success shadow-[0_0_10px_#4ade80]'} animate-pulse`} />
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">{room.status === 'PLAYING' ? 'Mission In Progress' : 'Broadcasting'}</span>
                </div>

                <div>
                    <h3 className="text-xl font-display font-bold text-white group-hover:text-neon-cyan transition-colors truncate pr-10">{room.name}</h3>
                    <p className="text-white/30 text-xs font-medium uppercase tracking-tighter">Classic Mafia Protocol</p>
                </div>

                <div className="flex items-center justify-between mt-2 pt-4 border-t border-white/5">
                    <div className="flex items-center gap-2 text-white/60">
                        <Users size={16} />
                        <span className="text-sm font-bold">{room.players.length}/{room.maxPlayers}</span>
                    </div>
                    <div className="flex items-center gap-1 text-neon-cyan opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                        <span className="text-[10px] font-black uppercase">Intercept</span>
                        <ArrowRight size={14} />
                    </div>
                </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
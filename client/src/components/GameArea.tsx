'use client';

import { useEffect, useState } from 'react';
import { Room, GamePhase } from '@/types';
import { useSocket } from '@/hooks/useSocket';
import RoleCard from './game/RoleCard';
import NightPhase from './game/NightPhase';
import DayPhase from './game/DayPhase';
import VotingPhase from './game/VotingPhase';
import { motion, AnimatePresence } from 'framer-motion';

interface GameAreaProps {
  room: Room;
  currentPlayerId: string;
}

export default function GameArea({ room, currentPlayerId }: GameAreaProps) {
  const { socket } = useSocket();
  const me = room.players.find(p => p.id === currentPlayerId);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    if (socket) {
      socket.on('private_message', (msg) => {
        setNotification(msg);
        setTimeout(() => setNotification(null), 5000);
      });
    }
    return () => {
      socket?.off('private_message');
    };
  }, [socket]);

  // Dynamic Background Colors
  const getPhaseTheme = (phase: GamePhase) => {
    switch (phase) {
      case 'NIGHT': return '#1e1b4b'; // indigo-950
      case 'DAY': return '#f0f9ff';   // sky-50
      case 'VOTING': return '#431407'; // orange-950 (Darker for contrast)
      default: return '#1A1B4B';
    }
  };

  // Text Color based on Phase
  const getTextColor = (phase: GamePhase) => {
    return phase === 'DAY' ? 'text-slate-900' : 'text-white';
  };

  if (room.phase === 'GAME_OVER') {
    return (
      <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 text-white p-4 backdrop-blur-xl">
         <motion.div 
           initial={{ scale: 0 }} 
           animate={{ scale: 1 }} 
           className="text-center"
         >
          <div className="text-8xl mb-6">{room.winner === 'MAFIA' ? '💀' : room.winner === 'VILLAGERS' ? '🎉' : '🤡'}</div>
          <h1 className="text-6xl font-display font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-pop-purple to-pop-pink">
            {room.winner === 'MAFIA' ? 'MAFIA WINS' : 
             room.winner === 'VILLAGERS' ? 'VILLAGERS WIN' : 
             'JOKER WINS'}
          </h1>
          <p className="text-2xl text-white/60 mb-8 font-display">The game has ended.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-10 py-4 bg-white text-black rounded-full font-bold hover:bg-pop-yellow hover:scale-105 transition-all shadow-xl"
          >
            Back to Lobby
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div 
      animate={{ backgroundColor: getPhaseTheme(room.phase) }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
      className={`relative w-full h-full overflow-hidden ${getTextColor(room.phase)}`}
    >
      {/* Background Ambience Animations */}
      {room.phase === 'NIGHT' && (
        <div className="absolute inset-0 pointer-events-none">
           <div className="absolute top-10 left-20 w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '0s' }} />
           <div className="absolute top-40 right-40 w-1.5 h-1.5 bg-purple-300 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
           <div className="absolute bottom-20 left-1/3 w-1 h-1 bg-indigo-300 rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        </div>
      )}
      
      {/* Private Notification Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 20, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="absolute top-0 left-0 right-0 z-[100] flex justify-center pointer-events-none"
          >
            <div className="bg-black/80 text-white px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-md border border-white/20 flex items-center gap-3">
              <span className="text-2xl">🕵️‍♂️</span>
              <span className="font-bold">{notification}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="h-full flex flex-col p-4 md:p-8 relative z-10">
        {/* Top Info Bar */}
        <div className="flex justify-between items-start mb-6">
           <div className="flex items-center gap-4">
             {me?.role && <RoleCard role={me.role} username={me.username} />}
           </div>
           
           <div className="text-right">
             <div className="text-xs font-bold uppercase tracking-widest opacity-60">Round {room.round}</div>
             <div className="font-display font-black text-3xl tracking-tight">{room.phase}</div>
           </div>
        </div>

        {/* Phase Content */}
        <div className="flex-1 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={room.phase}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="h-full"
            >
              {room.phase === 'NIGHT' && (
                <NightPhase players={room.players} currentUser={me!} roomId={room.id} timer={room.timer} />
              )}
              {room.phase === 'DAY' && (
                <DayPhase players={room.players} timer={room.timer} lastNightResult={room.lastNightResult} />
              )}
              {room.phase === 'VOTING' && (
                <VotingPhase players={room.players} currentUser={me!} roomId={room.id} timer={room.timer} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

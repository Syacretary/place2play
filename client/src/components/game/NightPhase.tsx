'use client';

import { useState } from 'react';
import { Player } from '@/types';
import { useSocket } from '@/hooks/useSocket';
import { motion } from 'framer-motion';
import { Moon, Shield, Search, Skull } from 'lucide-react';
import PlayerGrid from './PlayerGrid';

interface NightPhaseProps {
  players: Player[];
  currentUser: Player;
  roomId: string;
  timer: number;
}

export default function NightPhase({ players, currentUser, roomId, timer }: NightPhaseProps) {
  const { socket } = useSocket();
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [actionSubmitted, setActionSubmitted] = useState(false);

  const handleAction = () => {
    if (!selectedTarget || !socket) return;

    let action: 'KILL' | 'SAVE' | 'INVESTIGATE' | null = null;
    
    if (currentUser.role === 'MAFIA') action = 'KILL';
    if (currentUser.role === 'DOCTOR') action = 'SAVE';
    if (currentUser.role === 'DETECTIVE') action = 'INVESTIGATE';

    if (action) {
      socket.emit('submit_night_action', {
        roomId,
        action,
        targetId: selectedTarget
      });
      setActionSubmitted(true);
    }
  };

  const getRoleConfig = () => {
    switch (currentUser.role) {
      case 'MAFIA': 
        return { 
          icon: <Skull size={24} />, 
          color: 'text-red-400', 
          bg: 'from-red-900/80 to-red-900/40',
          title: 'Eliminate a Villager',
          btn: 'bg-red-500 hover:bg-red-400'
        };
      case 'DOCTOR': 
        return { 
          icon: <Shield size={24} />, 
          color: 'text-emerald-400', 
          bg: 'from-emerald-900/80 to-emerald-900/40',
          title: 'Protect Someone',
          btn: 'bg-emerald-500 hover:bg-emerald-400'
        };
      case 'DETECTIVE': 
        return { 
          icon: <Search size={24} />, 
          color: 'text-amber-400', 
          bg: 'from-amber-900/80 to-amber-900/40',
          title: 'Investigate Suspicion',
          btn: 'bg-amber-500 hover:bg-amber-400'
        };
      default: 
        return { 
          icon: <Moon size={24} />, 
          color: 'text-indigo-300', 
          bg: 'from-indigo-900/80 to-indigo-900/40',
          title: 'Sleep Well...',
          btn: 'bg-indigo-500' 
        };
    }
  };

  const config = getRoleConfig();
  const isActiveRole = ['MAFIA', 'DOCTOR', 'DETECTIVE'].includes(currentUser.role || '');

  return (
    <div className="flex flex-col h-full w-full relative">
      
      {/* Timer / Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex flex-col items-center mb-8"
      >
        <div className="text-6xl mb-2 animate-pulse">🌙</div>
        <h2 className="text-4xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">
          Nightfall
        </h2>
        <div className="w-64 h-2 bg-white/10 rounded-full mt-4 overflow-hidden">
          <motion.div 
            initial={{ width: '100%' }}
            animate={{ width: '0%' }}
            transition={{ duration: 15, ease: "linear" }} // Matching server timer approx
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-600"
          />
        </div>
      </motion.div>

      {/* Main Grid */}
      <div className="flex-1 overflow-y-auto px-4 pb-32 custom-scrollbar">
        {isActiveRole && !actionSubmitted && currentUser.isAlive ? (
          <PlayerGrid 
            players={players} 
            selectedId={selectedTarget} 
            onSelect={setSelectedTarget}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-1/2 opacity-50">
             <p className="text-xl font-display text-indigo-200">
               {actionSubmitted ? "Waiting for others..." : "Shhh... everyone is sleeping."}
             </p>
          </div>
        )}
      </div>

      {/* Floating Action Bar */}
      {isActiveRole && !actionSubmitted && currentUser.isAlive && (
        <motion.div 
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-xl"
        >
          <div className={`backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-2xl bg-gradient-to-b ${config.bg} flex items-center justify-between gap-4`}>
             <div className="flex items-center gap-4 pl-2">
               <div className={`p-3 rounded-full bg-black/20 ${config.color}`}>
                 {config.icon}
               </div>
               <div>
                 <div className={`font-bold uppercase tracking-wider text-xs opacity-70 ${config.color}`}>Your Mission</div>
                 <div className="font-display font-bold text-lg">{config.title}</div>
               </div>
             </div>

             <button
               onClick={handleAction}
               disabled={!selectedTarget}
               className={`${config.btn} text-white font-bold py-3 px-6 rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95`}
             >
               Confirm
             </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
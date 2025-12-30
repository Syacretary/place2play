'use client';

import { useState } from 'react';
import { Player } from '@/types';
import { useSocket } from '@/hooks/useSocket';
import { motion } from 'framer-motion';
import { AlertTriangle, Vote } from 'lucide-react';
import PlayerGrid from './PlayerGrid';

interface VotingPhaseProps {
  players: Player[];
  currentUser: Player;
  roomId: string;
  timer: number;
}

export default function VotingPhase({ players, currentUser, roomId, timer }: VotingPhaseProps) {
  const { socket } = useSocket();
  const [selectedVote, setSelectedVote] = useState<string | null>(null);

  const handleVote = (targetId: string) => {
    if (!currentUser.isAlive) return;
    
    setSelectedVote(targetId);
    if (socket) {
      socket.emit('submit_vote', {
        roomId,
        targetId
      });
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex flex-col items-center mb-6">
        <div className="text-6xl mb-2 animate-pulse">🗳️</div>
        <h2 className="text-4xl font-display font-black text-white">
          Cast Your Vote
        </h2>
        
        {/* Urgent Timer */}
        <div className="w-full max-w-md h-4 bg-black/30 rounded-full mt-4 overflow-hidden border border-white/10">
          <motion.div 
            initial={{ width: '100%' }}
            animate={{ width: '0%', backgroundColor: ["#facc15", "#f97316", "#ef4444"] }}
            transition={{ duration: 10, ease: "linear" }}
            className="h-full"
          />
        </div>
        <div className="text-red-300 font-mono font-bold mt-1">{timer}s remaining</div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-10 custom-scrollbar">
        <div className="mb-8 text-center text-white/70 font-medium">
           Tap a player to vote for their elimination.
        </div>

        <PlayerGrid 
          players={players} 
          selectedId={selectedVote} 
          onSelect={handleVote}
          phase="VOTING" // Hint for grid to maybe show counters in future
        />
        
        {!currentUser.isAlive && (
          <div className="mt-8 flex items-center justify-center gap-2 text-white/50 bg-black/20 p-4 rounded-xl">
             <Skull size={20} />
             <span>You are dead and cannot vote.</span>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper component for the Skull icon since it wasn't imported
function Skull({ size, className }: { size: number, className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="9" cy="12" r="1" />
      <circle cx="15" cy="12" r="1" />
      <path d="M8 20v2h8v-2" />
      <path d="m12.5 17-.5-1-.5 1h1z" />
      <path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20" />
    </svg>
  )
}
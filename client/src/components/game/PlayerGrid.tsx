'use client';

import { Player } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Ghost, Crown, CheckCircle2, Skull } from 'lucide-react';

interface PlayerGridProps {
  players: Player[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  votingMode?: boolean; // If true, shows vote counts if available (removed from type currently, but good for future)
  phase?: string;
}

export default function PlayerGrid({ players, selectedId, onSelect, phase }: PlayerGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8 place-items-center">
      <AnimatePresence>
        {players.map((player, index) => {
          const isDead = !player.isAlive;
          const isSelected = selectedId === player.id;
          const isSelectable = onSelect && !isDead;

          return (
            <motion.button
              key={player.id}
              layout
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => isSelectable && onSelect(player.id)}
              disabled={!isSelectable}
              className={`relative group flex flex-col items-center gap-3 ${!isSelectable ? 'cursor-default' : 'cursor-pointer'}`}
            >
              {/* Avatar Container */}
              <div className="relative">
                <motion.div
                  className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 shadow-xl flex items-center justify-center text-5xl overflow-hidden transition-all duration-300
                    ${isDead 
                      ? 'bg-gray-800 border-gray-700 grayscale' 
                      : isSelected 
                        ? 'bg-white/10 border-pop-pink shadow-[0_0_30px_rgba(255,0,127,0.6)] scale-110' 
                        : 'bg-black/20 border-white/10 group-hover:border-white/30 group-hover:bg-white/5'
                    }
                  `}
                >
                  {/* Avatar Emoji */}
                  <span className={isDead ? 'opacity-50 blur-[2px]' : ''}>{player.avatar}</span>
                  
                  {/* Dead Overlay */}
                  {isDead && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <Skull size={40} className="text-gray-400" />
                    </div>
                  )}

                  {/* Host Crown */}
                  {player.isHost && (
                    <div className="absolute -top-2 -right-2 bg-pop-yellow text-black p-1.5 rounded-full shadow-lg border-2 border-[#1A1B4B]">
                      <Crown size={14} fill="black" />
                    </div>
                  )}

                  {/* Selection Indicator */}
                  {isSelected && (
                    <motion.div 
                      layoutId="selection-ring"
                      className="absolute inset-0 border-4 border-pop-pink rounded-full animate-pulse" 
                    />
                  )}
                </motion.div>
                
                {/* Vote Count Badge (Mockup for now as votes aren't in Player type yet fully synced) */}
                {/* 
                <div className="absolute -bottom-2 -right-2 bg-pop-orange text-white w-8 h-8 flex items-center justify-center rounded-full font-bold border-2 border-[#1A1B4B] shadow-lg">
                   2
                </div>
                */}
              </div>

              {/* Name Tag */}
              <div className={`px-4 py-1.5 rounded-xl text-sm font-bold truncate max-w-[120px] transition-colors
                ${isSelected 
                  ? 'bg-pop-pink text-white shadow-lg' 
                  : isDead
                    ? 'bg-gray-800/50 text-gray-500 line-through'
                    : 'bg-black/30 text-white/80 border border-white/5 group-hover:bg-white/10'
                }
              `}>
                {player.username}
              </div>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

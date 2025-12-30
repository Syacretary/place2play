"use client";

import { motion, AnimatePresence } from "framer-motion";
import GameButton from "./GameButton";
import { AlertTriangle, Info, X, Vote, Gavel } from "lucide-react";
import { Player } from "@/types";

interface GameAlertProps {
  isOpen: boolean;
  message: React.ReactNode;
  title?: string;
  type?: 'error' | 'info' | 'success' | 'voting';
  image?: string; 
  votes?: Record<string, number>; 
  players?: Player[]; 
  onClose: () => void;
}

export default function GameAlert({ isOpen, message, title, type = 'info', image, votes, players, onClose }: GameAlertProps) {
  const getIcon = () => {
    if (type === 'error') return <AlertTriangle size={32} strokeWidth={3} />;
    if (type === 'voting') return <Gavel size={32} strokeWidth={3} />;
    return <Info size={32} strokeWidth={3} />;
  };

  const getColors = () => {
      if (type === 'error') return 'border-neon-danger shadow-neon-danger/20';
      if (type === 'voting') return 'border-neon-yellow shadow-neon-yellow/20';
      return 'border-neon-cyan shadow-neon-cyan/20';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center px-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div 
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={`
              relative w-full max-w-sm bg-space-800 rounded-3xl p-6 border-4 shadow-2xl flex flex-col items-center gap-4 text-center
              ${getColors()}
            `}
          >
            {/* Image or Icon */}
            {image ? (
                <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-24 h-24 rounded-full border-4 border-white shadow-2xl overflow-hidden mb-2"
                >
                    <img src={image} alt="Alert" className="w-full h-full object-cover" />
                </motion.div>
            ) : (
                <div className={`
                w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-2
                ${type === 'error' ? 'bg-neon-danger text-white' : 'bg-neon-yellow text-space-950'}
                `}>
                    {getIcon()}
                </div>
            )}

            {/* Content */}
            <div className="w-full">
              {title && (
                <h3 className={`font-display font-black text-2xl uppercase mb-2 ${type === 'error' ? 'text-neon-danger' : 'text-neon-yellow'}`}>
                  {title}
                </h3>
              )}
              <div className="text-white font-bold leading-relaxed mb-4">
                {message}
              </div>

              {/* Vote Tally Section */}
              {votes && Object.keys(votes).length > 0 && players && (
                  <div className="bg-space-900 rounded-2xl p-4 mt-2 border border-white/10 text-left">
                      <div className="flex items-center gap-2 mb-3 border-b border-white/10 pb-2">
                          <Vote size={16} className="text-neon-cyan" />
                          <span className="text-[10px] font-black uppercase text-white/50 tracking-widest">Vote Tally</span>
                      </div>
                      <div className="space-y-2">
                          {Object.entries(votes)
                            .sort((a, b) => b[1] - a[1])
                            .map(([pid, count]) => {
                              const p = players.find(pl => pl.id === pid);
                              if (!p) return null;
                              return (
                                  <div key={pid} className="flex justify-between items-center">
                                      <div className="flex items-center gap-2">
                                          <img src={`/images/${p.avatar}`} className="w-6 h-6 rounded-full border border-white/20" />
                                          <span className="text-sm font-bold text-white truncate max-w-[120px]">{p.username}</span>
                                      </div>
                                      <span className="bg-neon-cyan/20 text-neon-cyan px-2 py-0.5 rounded-lg text-xs font-black">
                                          {count}
                                      </span>
                                  </div>
                              );
                          })}
                      </div>
                  </div>
              )}
            </div>

            {/* Actions */}
            <GameButton 
              variant={type === 'error' ? 'danger' : 'primary'} 
              className="w-full mt-2" 
              onClick={onClose}
            >
              ACKNOWLEDGE
            </GameButton>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
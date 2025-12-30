"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun, Cloud, Star, Wind } from "lucide-react";

type Phase = 'LOBBY' | 'DAY' | 'NIGHT' | 'VOTING' | 'GAME_OVER';

interface PhaseBackgroundProps {
  phase: Phase;
}

export default function PhaseBackground({ phase }: PhaseBackgroundProps) {
  
  // 1. Background Gradients
  const getGradient = (p: Phase) => {
    switch (p) {
      case 'NIGHT': return "bg-gradient-to-b from-[#0B0C15] via-[#1A1B4B] to-[#240046]";
      case 'DAY': return "bg-gradient-to-b from-[#4facfe] to-[#00f2fe]";
      case 'VOTING': return "bg-gradient-to-b from-[#200122] to-[#6f0000]";
      case 'GAME_OVER': return "bg-black";
      default: return "bg-space-950"; // Lobby
    }
  };

  return (
    <div className="absolute inset-0 z-0 overflow-hidden transition-colors duration-[2000ms] pointer-events-none">
       {/* Base Gradient Layer */}
       <motion.div 
         className={`absolute inset-0 ${getGradient(phase)}`}
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         transition={{ duration: 2 }} 
       />

       <AnimatePresence>
          {/* --- NIGHT ELEMENTS --- */}
          {phase === 'NIGHT' && (
            <motion.div
               key="night-sky"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 2 }}
               className="absolute inset-0"
            >
               {/* Stars */}
               {Array.from({ length: 20 }).map((_, i) => (
                  <motion.div
                    key={`star-${i}`}
                    className="absolute text-white/30"
                    style={{ 
                        top: `${Math.random() * 60}%`, 
                        left: `${Math.random() * 100}%` 
                    }}
                    animate={{ opacity: [0.2, 1, 0.2] }}
                    transition={{ duration: 2 + Math.random() * 3, repeat: Infinity }}
                  >
                     <Star size={8 + Math.random() * 8} fill="currentColor" />
                  </motion.div>
               ))}
               {/* Moon */}
               <motion.div
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 3, ease: "easeOut" }}
                  className="absolute top-10 right-10 text-yellow-100/80 drop-shadow-[0_0_30px_rgba(255,255,200,0.5)]"
               >
                  <Moon size={120} fill="currentColor" strokeWidth={0} />
               </motion.div>
            </motion.div>
          )}

          {/* --- DAY ELEMENTS --- */}
          {phase === 'DAY' && (
             <motion.div
               key="day-sky"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 2 }}
               className="absolute inset-0"
             >
                {/* Sun */}
                <motion.div
                   initial={{ y: 100, opacity: 0, rotate: 0 }}
                   animate={{ y: 0, opacity: 1, rotate: 360 }}
                   transition={{ 
                       y: { duration: 2, ease: "easeOut" },
                       rotate: { duration: 60, repeat: Infinity, ease: "linear" }
                   }}
                   className="absolute top-[-50px] left-[-50px] text-yellow-300 drop-shadow-[0_0_50px_rgba(255,200,0,0.8)]"
                >
                   <Sun size={200} fill="currentColor" strokeWidth={1} />
                </motion.div>

                {/* Clouds */}
                <motion.div
                   initial={{ x: -100, opacity: 0 }}
                   animate={{ x: "120vw", opacity: 0.6 }}
                   transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                   className="absolute top-20 text-white/40"
                >
                   <Cloud size={100} fill="currentColor" />
                </motion.div>
             </motion.div>
          )}

          {/* --- VOTING ELEMENTS --- */}
          {phase === 'VOTING' && (
             <motion.div
                key="voting-sky"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2 }}
                className="absolute inset-0"
             >
                {/* Embers / Leaves */}
                {Array.from({ length: 15 }).map((_, i) => (
                   <motion.div
                     key={`ember-${i}`}
                     className="absolute w-2 h-2 bg-orange-500/60 rounded-full blur-[1px]"
                     initial={{ x: Math.random() * window.innerWidth, y: window.innerHeight + 10 }}
                     animate={{ 
                         y: -50, 
                         x: `calc(${Math.random() * window.innerWidth}px + ${Math.random() * 100 - 50}px)` 
                     }}
                     transition={{ duration: 5 + Math.random() * 5, repeat: Infinity, ease: "linear" }}
                   />
                ))}
                
                {/* Red Pulse Vignette */}
                <motion.div 
                   animate={{ opacity: [0, 0.3, 0] }}
                   transition={{ duration: 2, repeat: Infinity }}
                   className="absolute inset-0 bg-radial-gradient from-transparent to-red-900/50"
                />
             </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
}

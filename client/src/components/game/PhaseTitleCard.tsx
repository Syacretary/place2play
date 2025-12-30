"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun, Cloud, Megaphone, CheckCircle } from "lucide-react";

type Phase = 'LOBBY' | 'DAY' | 'NIGHT' | 'VOTING' | 'GAME_OVER';

interface PhaseTitleCardProps {
  phase: Phase;
  isVisible: boolean;
}

export default function PhaseTitleCard({ phase, isVisible }: PhaseTitleCardProps) {
  
  const getPhaseContent = () => {
    switch(phase) {
        case 'NIGHT': 
            return {
                title: "NIGHT FALLS",
                color: "text-neon-purple",
                icon: <Moon size={64} className="text-yellow-100 drop-shadow-[0_0_15px_rgba(255,255,200,0.8)]" />,
                iconPos: "bottom-right"
            };
        case 'DAY':
            return {
                title: "DAY BREAK",
                color: "text-sky-300",
                icon: (
                    <div className="flex gap-2">
                        <Sun size={64} className="text-yellow-400 animate-spin-slow" />
                        <Cloud size={48} className="text-white/80" />
                    </div>
                ),
                iconPos: "top-right"
            };
        case 'VOTING':
            return {
                title: "VOTING TIME",
                color: "text-orange-500",
                icon: <Megaphone size={64} className="text-red-500 -rotate-12" />,
                iconPos: "center-left"
            };
        case 'VOTING_RESULT':
            return {
                title: "VOTING RESULTS",
                color: "text-neon-success",
                icon: <CheckCircle size={64} className="text-white" />,
                iconPos: "center-right"
            };
        default: return null;
    }
  };

  const content = getPhaseContent();
  if (!content) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="absolute inset-0 z-[70] flex items-center justify-center pointer-events-none">
            {/* Feathered Wipe Background */}
            <motion.div 
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                exit={{ scaleX: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease: "circInOut" }}
                className="w-full h-48 bg-black/80 backdrop-blur-md flex items-center justify-center border-y-4 border-white/10 relative overflow-hidden"
                style={{ maskImage: 'linear-gradient(to right, transparent, black 20%, black 80%, transparent)' }}
            >
                {/* Title Text */}
                <motion.h1 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ delay: 0.2 }}
                    className={`font-display text-6xl md:text-8xl font-black tracking-widest ${content.color} drop-shadow-2xl z-10`}
                >
                    {content.title}
                </motion.h1>

                {/* Decorative Icons */}
                <motion.div 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ delay: 0.3, type: "spring" }}
                    className={`absolute ${
                        content.iconPos === 'bottom-right' ? 'bottom-2 right-[20%]' :
                        content.iconPos === 'top-right' ? 'top-2 right-[20%]' :
                        'left-[20%]'
                    }`}
                >
                    {content.icon}
                </motion.div>
            </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

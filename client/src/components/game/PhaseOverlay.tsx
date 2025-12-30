"use client";

import { motion, AnimatePresence } from "framer-motion";

type Phase = 'LOBBY' | 'DAY' | 'NIGHT' | 'VOTING' | 'GAME_OVER';

interface PhaseOverlayProps {
  phase: Phase;
}

export default function PhaseOverlay({ phase }: PhaseOverlayProps) {
  // We use this component to tint the WHOLE screen based on game state
  // It sits on top of the background but below the UI
  
  const getOverlayStyle = (phase: Phase) => {
    switch (phase) {
      case 'NIGHT':
        return "bg-indigo-950/80 mix-blend-multiply"; // Dark, sleepy blue
      case 'DAY':
        return "bg-sky-500/10 mix-blend-overlay"; // Bright, sunny hint
      case 'VOTING':
        return "bg-orange-600/20 mix-blend-overlay"; // Tense orange
      case 'GAME_OVER':
        return "bg-black/60";
      default: // LOBBY
        return "bg-transparent";
    }
  };

  const getParticleColor = (phase: Phase) => {
     switch (phase) {
      case 'NIGHT': return "rgba(255, 255, 255, 0.3)"; // Stars
      case 'VOTING': return "rgba(255, 69, 0, 0.3)"; // Embers
      default: return "transparent";
    }
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <motion.div 
        className={`absolute inset-0 transition-colors duration-1000 ${getOverlayStyle(phase)}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />
      
      {/* Atmosphere Particles (Stars for Night, Embers for Voting) */}
      <AnimatePresence>
        {(phase === 'NIGHT' || phase === 'VOTING') && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
          >
             {/* Simple CSS-based particles or gradient pulses could go here. 
                 For performance, we'll use a subtle pulse effect. */}
             <div className="absolute inset-0 animate-pulse-fast opacity-30"
                  style={{ 
                    backgroundImage: `radial-gradient(circle, ${getParticleColor(phase)} 1px, transparent 1px)`,
                    backgroundSize: '100px 100px'
                  }} 
             />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

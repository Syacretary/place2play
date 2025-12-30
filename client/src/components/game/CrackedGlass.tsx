"use client";

import { motion } from "framer-motion";

export default function CrackedGlass() {
  return (
    <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden mix-blend-overlay opacity-50">
       <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Main Cracks */}
          <motion.path 
             d="M0 0 L30 40 L10 60 M30 40 L60 20 M30 40 L50 70 L90 80"
             stroke="white" 
             strokeWidth="0.2"
             initial={{ pathLength: 0, opacity: 0 }}
             animate={{ pathLength: 1, opacity: 1 }}
             transition={{ duration: 0.2 }}
             fill="none"
          />
          <motion.path 
             d="M100 0 L70 30 L90 50 M70 30 L40 10"
             stroke="white" 
             strokeWidth="0.2"
             initial={{ pathLength: 0, opacity: 0 }}
             animate={{ pathLength: 1, opacity: 1 }}
             transition={{ duration: 0.3, delay: 0.1 }}
             fill="none"
          />
          {/* Spiderweb center */}
          <motion.circle 
            cx="50" cy="50" r="15" 
            stroke="white" 
            strokeWidth="0.1" 
            fill="none" 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }} 
            className="opacity-20"
          />
       </svg>
       {/* Vignette */}
       <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/80" />
    </div>
  );
}

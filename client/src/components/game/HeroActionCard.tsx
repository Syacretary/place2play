"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck } from "lucide-react";

interface HeroActionCardProps {
  message: string | null;
  onClose: () => void;
}

export default function HeroActionCard({ message, onClose }: HeroActionCardProps) {
  return (
    <AnimatePresence>
      {message && (
        <div className="absolute inset-0 z-[80] flex items-center justify-center pointer-events-none p-4">
            <motion.div 
                initial={{ scale: 0.5, opacity: 0, y: 50 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 1.2, opacity: 0 }}
                transition={{ type: "spring", damping: 15 }}
                onAnimationComplete={() => setTimeout(onClose, 4000)}
                className="bg-gradient-to-r from-green-600/90 to-emerald-900/90 backdrop-blur-xl border-4 border-neon-success p-8 rounded-3xl shadow-[0_0_50px_rgba(0,255,127,0.4)] flex flex-col items-center gap-4 text-center max-w-lg"
            >
                <motion.div 
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 0.5, repeat: 3 }}
                    className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-green-600 shadow-inner"
                >
                    <ShieldCheck size={64} strokeWidth={3} />
                </motion.div>

                <div>
                    <h2 className="font-display text-2xl text-white/70 uppercase tracking-tighter">Mission Accomplished</h2>
                    <h1 className="font-display text-4xl md:text-5xl font-black text-white leading-tight drop-shadow-lg">
                        {message}
                    </h1>
                </div>

                <div className="w-full h-1 bg-white/20 rounded-full mt-4 overflow-hidden">
                    <motion.div 
                        initial={{ width: "100%" }}
                        animate={{ width: 0 }}
                        transition={{ duration: 4, ease: "linear" }}
                        className="h-full bg-white"
                    />
                </div>
            </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

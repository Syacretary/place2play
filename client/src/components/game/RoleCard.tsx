'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Role } from '@/types';

interface RoleCardProps {
  role: Role;
  username: string;
}

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  MAFIA: "Kill the villagers at night. Don't get caught.",
  DOCTOR: "Save one person each night. You can save yourself.",
  DETECTIVE: "Investigate one person each night to find the Mafia.",
  JOKER: "Get voted out during the day to win.",
  VILLAGER: "Find the Mafia and vote them out."
};

const ROLE_COLORS: Record<Role, string> = {
  MAFIA: "bg-red-600",
  DOCTOR: "bg-teal-500",
  DETECTIVE: "bg-amber-600",
  JOKER: "bg-purple-600",
  VILLAGER: "bg-blue-500"
};

export default function RoleCard({ role, username }: RoleCardProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <div className="perspective-1000 w-64 h-96 cursor-pointer" onClick={() => setIsRevealed(!isRevealed)}>
      <motion.div
        className="w-full h-full relative preserve-3d transition-all duration-500"
        animate={{ rotateY: isRevealed ? 180 : 0 }}
        transition={{ duration: 0.6 }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Front (Hidden) */}
        <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-indigo-900 to-slate-900 rounded-xl border-2 border-white/20 flex flex-col items-center justify-center shadow-2xl p-6">
          <div className="text-6xl mb-4">🎭</div>
          <h3 className="text-2xl font-bold text-white mb-2">Tap to Reveal</h3>
          <p className="text-white/50 text-sm text-center">Only you can see this.</p>
        </div>

        {/* Back (Revealed) */}
        <div 
          className={`absolute inset-0 backface-hidden ${ROLE_COLORS[role]} rounded-xl border-2 border-white/20 flex flex-col items-center justify-center shadow-2xl p-6 text-center`}
          style={{ transform: "rotateY(180deg)" }}
        >
          <div className="text-xl font-bold text-white/80 mb-6 uppercase tracking-widest">Your Role</div>
          <h2 className="text-4xl font-black text-white mb-4">{role}</h2>
          <p className="text-white font-medium">{ROLE_DESCRIPTIONS[role]}</p>
        </div>
      </motion.div>
    </div>
  );
}

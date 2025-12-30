'use client';

import { Player } from '@/types';
import PlayerGrid from './PlayerGrid';
import { Sun } from 'lucide-react';

interface DayPhaseProps {
  players: Player[];
  timer: number;
  lastNightResult?: string;
}

export default function DayPhase({ players, timer, lastNightResult }: DayPhaseProps) {
  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex flex-col items-center mb-8">
        <div className="text-6xl mb-2 animate-bounce-slow">☀️</div>
        <h2 className="text-4xl font-display font-black text-slate-800">
          Morning Report
        </h2>
        <div className="text-xl font-bold text-slate-500 mt-2">{timer}s discussion</div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-10 custom-scrollbar">
        {/* Report Card */}
        <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow-xl border-l-8 border-pop-orange mb-10 transform -rotate-1">
           <h3 className="font-bold text-slate-400 uppercase tracking-widest text-xs mb-2">Breaking News</h3>
           <p className="text-2xl font-display font-bold text-slate-800 leading-tight">
             {lastNightResult || "It was a quiet night..."}
           </p>
        </div>

        <PlayerGrid players={players} />
        
        <div className="mt-8 text-center bg-blue-100/50 p-6 rounded-2xl border border-blue-200">
          <p className="text-slate-600 font-bold flex items-center justify-center gap-2">
            <Sun className="text-orange-500" />
            Discuss who is acting suspicious in the chat!
          </p>
        </div>
      </div>
    </div>
  );
}
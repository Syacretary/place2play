"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Users, ArrowLeft, ArrowRight, Dices, Globe, Lock, Settings, Plus, Sword } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useSocket } from "@/hooks/useSocket";
import { useAlert } from "@/components/providers/AlertProvider";
import GameButton from "@/components/ui/GameButton";
import RoomList from "@/components/RoomList";

const AVATAR_IMAGES = [
  "warga.jpeg", "warga1.jpeg", "warga2.jpeg", "mafia.jpeg", 
  "doctor.jpeg", "detective.jpeg", "thief.jpeg", "playwright.jpeg", "joker.jpeg"
];

export default function LandingPage() {
  const router = useRouter();
  const { socket, isConnected } = useSocket();
  const { showAlert } = useAlert();

  const [nickname, setNickname] = useState("");
  const [avatarIdx, setAvatarIdx] = useState(0);
  const [view, setView] = useState<'HOME' | 'CREATE' | 'LOBBY'>('HOME');
  const [isCreating, setIsCreating] = useState(false);

  // Room Creation States
  const [roomName, setRoomName] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  useEffect(() => {
    const savedName = localStorage.getItem('mafia_username');
    if (savedName) {
        setNickname(savedName);
        setRoomName(`${savedName}'s Room`);
    }
    const savedAvatar = localStorage.getItem('mafia_avatar');
    if (savedAvatar) {
        const idx = AVATAR_IMAGES.indexOf(savedAvatar);
        if (idx !== -1) setAvatarIdx(idx);
    }
  }, []);

  // Request rooms when entering lobby view
  useEffect(() => {
    if (view === 'LOBBY' && socket) {
        socket.emit('get_rooms');
    }
  }, [view, socket]);

  const cycleAvatar = (dir: 'next' | 'prev') => {
    if (dir === 'next') setAvatarIdx((prev) => (prev + 1) % AVATAR_IMAGES.length);
    else setAvatarIdx((prev) => (prev - 1 + AVATAR_IMAGES.length) % AVATAR_IMAGES.length);
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || !roomName.trim()) return;
    
    setIsCreating(true);
    const userId = localStorage.getItem('mafia_userid') || uuidv4();
    localStorage.setItem('mafia_userid', userId);
    localStorage.setItem('mafia_username', nickname);
    localStorage.setItem('mafia_avatar', AVATAR_IMAGES[avatarIdx]);

    socket?.emit('create_room', { 
      name: roomName, 
      isPublic, 
      gameType: 'MAFIA',
      hostUser: { userId, username: nickname, avatar: AVATAR_IMAGES[avatarIdx] }
    }, (roomId) => {
      router.push(`/room/${roomId}`);
    });
  };

  const renderHome = () => (
    <motion.div 
      initial={{ scale: 0.95, opacity: 0 }} 
      animate={{ scale: 1, opacity: 1 }} 
      exit={{ scale: 0.95, opacity: 0 }}
      className="bg-space-800/80 backdrop-blur-xl p-10 rounded-[2.5rem] border border-white/10 shadow-2xl w-full max-w-md flex flex-col gap-10 relative overflow-hidden"
    >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-neon-purple/20 blur-[100px] pointer-events-none" />
        
        <div className="flex flex-col items-center gap-6 relative z-10">
          <div className="flex items-center gap-8">
            <button onClick={() => cycleAvatar('prev')} className="p-3 hover:bg-white/5 rounded-full transition-all text-white/30 hover:text-white">
              <ArrowLeft size={28} />
            </button>
            <motion.div 
              key={avatarIdx} 
              initial={{ rotateY: -90, opacity: 0 }} 
              animate={{ rotateY: 0, opacity: 1 }} 
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="w-36 h-36 rounded-full border-4 border-white/10 shadow-2xl overflow-hidden bg-space-900 ring-8 ring-white/5"
            >
              <img src={`/images/${AVATAR_IMAGES[avatarIdx]}`} alt="Avatar" className="w-full h-full object-cover" />
            </motion.div>
            <button onClick={() => cycleAvatar('next')} className="p-3 hover:bg-white/5 rounded-full transition-all text-white/30 hover:text-white">
              <ArrowRight size={28} />
            </button>
          </div>
        </div>

        <div className="relative z-10 bg-space-950/50 rounded-full px-8 py-3 border border-white/5 shadow-inner">
          <input 
            type="text" 
            placeholder="ENTER NICKNAME" 
            value={nickname} 
            onChange={(e) => { setNickname(e.target.value); setRoomName(`${e.target.value}'s Room`); }} 
            className="w-full bg-transparent text-center text-2xl font-display font-bold focus:outline-none text-white placeholder:text-white/5 transition-all tracking-tight" 
            maxLength={12} 
          />
        </div>

        <div className="flex flex-col gap-3 relative z-10">
          <GameButton variant="primary" size="lg" className="w-full py-4 rounded-2xl text-lg font-bold tracking-tight" onClick={() => nickname.trim() ? setView('CREATE') : showAlert("Please enter a name!", "error")}>
            CREATE GAME
          </GameButton>
          <GameButton variant="ghost" size="lg" className="w-full py-4 rounded-2xl text-white/40 hover:text-white border border-white/5 bg-white/5 text-base font-bold" onClick={() => nickname.trim() ? setView('LOBBY') : showAlert("Please enter a name!", "error")}>
             BROWSE ROOMS
          </GameButton>
        </div>
    </motion.div>
  );

  const renderCreate = () => (
    <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="bg-space-800/80 backdrop-blur-xl p-10 rounded-[2.5rem] border border-white/10 shadow-2xl w-full max-w-md flex flex-col gap-8 relative" >
        <div className="flex items-center justify-between">
            <button onClick={() => setView('HOME')} className="p-2 hover:bg-white/5 rounded-full text-white/30 hover:text-white transition-colors">
                <ArrowLeft size={24}/>
            </button>
            <h2 className="text-xl font-display font-bold text-white tracking-widest">SETUP ROOM</h2>
            <div className="w-10" />
        </div>
        
        <div className="space-y-5">
            <div className="space-y-2">
                <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] ml-1">Satellite Name</label>
                <input type="text" value={roomName} onChange={(e) => setRoomName(e.target.value)} className="w-full bg-space-950/50 border border-white/5 px-5 py-3 rounded-2xl text-white font-bold focus:border-neon-cyan outline-none transition-all" placeholder="Enter name..." />
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] ml-1">Game Protocol</label>
                <div className="bg-space-950/80 p-4 rounded-[1.5rem] border border-white/5 flex items-center gap-4">
                    <div className="w-12 h-12 bg-neon-purple rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(160,32,240,0.4)]">
                        <Sword size={24} className="text-white" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-white font-bold text-lg leading-tight">Classic Mafia</span>
                        <span className="text-[10px] font-black text-white/30 uppercase">8-12 Players recommended</span>
                    </div>
                </div>
            </div>

            <div className="flex bg-space-950/50 p-1 rounded-xl border border-white/5 gap-1">
                <button onClick={() => setIsPublic(true)} className={`flex-1 py-2 rounded-lg transition-all text-[10px] font-black uppercase ${isPublic ? 'bg-neon-cyan text-space-950 shadow-lg' : 'text-white/30 hover:text-white/50'}`}>
                    Public
                </button>
                <button onClick={() => setIsPublic(false)} className={`flex-1 py-2 rounded-lg transition-all text-[10px] font-black uppercase ${!isPublic ? 'bg-neon-purple text-white shadow-lg' : 'text-white/30 hover:text-white/50'}`}>
                    Private
                </button>
            </div>
        </div>

        <GameButton variant="primary" size="lg" className="w-full py-6 text-xl rounded-2xl shadow-xl shadow-neon-cyan/10" onClick={handleCreateRoom} disabled={isCreating}>
            {isCreating ? 'PREPARING...' : 'LAUNCH MISSION'}
        </GameButton>
    </motion.div>
  );

  const renderLobby = () => (
    <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="w-full max-w-4xl flex flex-col gap-8" >
        <div className="flex items-center justify-between px-6">
            <button onClick={() => setView('HOME')} className="group flex items-center gap-3 text-white/30 hover:text-white transition-all">
                <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10"><ArrowLeft size={20}/></div>
                <span className="font-bold uppercase text-xs tracking-widest">Back to base</span>
            </button>
            <h2 className="text-3xl font-display font-bold text-white tracking-tighter">Active Rooms</h2>
            <button onClick={() => setView('CREATE')} className="flex items-center gap-2 bg-neon-cyan text-space-950 px-4 py-2 rounded-full font-black text-xs hover:scale-105 transition-transform">
                <Plus size={16} strokeWidth={3} /> NEW ROOM
            </button>
        </div>
        <div className="px-2">
            <RoomList onJoin={(id) => router.push(`/room/${id}`)} />
        </div>
    </motion.div>
  );

  return (
    <main className="min-h-screen bg-space-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-neon-cyan/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-neon-purple/10 rounded-full blur-[120px] animate-pulse" />
      </div>

      <header className="mb-6 md:mb-12 text-center relative z-10">
        <motion.h1 initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-4xl md:text-8xl font-display font-bold text-white tracking-tighter mb-2 px-4">PLACE 2 PLAY</motion.h1>
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.5 }} className="h-1 w-16 md:w-24 bg-neon-cyan mx-auto rounded-full" />
      </header>

      <AnimatePresence mode="wait">
        {view === 'HOME' && renderHome()}
        {view === 'CREATE' && renderCreate()}
        {view === 'LOBBY' && renderLobby()}
      </AnimatePresence>

      <footer className="mt-8 md:mt-12 flex items-center gap-4 text-white/10 text-[8px] md:text-[10px] font-bold tracking-[0.4em] uppercase">
        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-neon-success shadow-[0_0_8px_#4ade80]' : 'bg-red-500 shadow-[0_0_8px_#ef4444]'}`} />
        {isConnected ? 'System Online' : 'Offline Mode'}
      </footer>
    </main>
  );
}
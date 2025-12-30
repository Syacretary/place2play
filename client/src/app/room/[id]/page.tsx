"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Skull, ShieldPlus, Search, CheckCircle, 
  MessageSquare, Copy, Sliders, UserSearch, Eye, Settings, Play, XCircle, Sword, Square, X
} from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useSocket } from "@/hooks/useSocket";
import { useSound } from "@/hooks/useSound";
import { useAlert } from "@/components/providers/AlertProvider";
import GameButton from "@/components/ui/GameButton";
import ChatDrawer from "@/components/ChatBox";
import { Room, Player, GamePhase, Role } from "@/types";

import PhaseBackground from "@/components/game/PhaseBackground";
import PhaseTitleCard from "@/components/game/PhaseTitleCard";
import HeroActionCard from "@/components/game/HeroActionCard";
import CrackedGlass from "@/components/game/CrackedGlass";

export default function GameRoom() {
  const params = useParams();
  const roomId = params.id as string;
  const router = useRouter();
  const { socket } = useSocket();
  const { playSound } = useSound();
  const { showAlert } = useAlert();

  const [room, setRoom] = useState<Room | null>(null);
  const roomRef = useRef<Room | null>(null);
  const [visualPhase, setVisualPhase] = useState<string>('LOBBY');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [nextPhase, setNextPhase] = useState<GamePhase | 'LOBBY'>('LOBBY');
  const [chatOpen, setChatOpen] = useState(false);
  
  const [winner, setWinner] = useState<string | null>(null);
  const [isGameEnding, setIsGameEnding] = useState(false);
  const [showRoleCard, setShowRoleCard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAllRoles, setShowAllRoles] = useState(false);
  const [tempSettings, setTempSettings] = useState<any>(null);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  
  const [isDramaActive, setIsDramaActive] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [swappedTargets, setSwappedTargets] = useState<string[]>([]);
  const [stolenVictimId, setStolenVictimId] = useState<string | null>(null);
  const [isMafiaTarget, setIsMafiaTarget] = useState(false);
  const [heroMessage, setHeroMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [hasVoted, setHasVoted] = useState(false);
  const [lastProcessedAlert, setLastProcessedAlert] = useState<string>("");
  const [investigations, setInvestigations] = useState<Record<string, 'MAFIA' | 'INNOCENT'>>({});
  const [lastSavedId, setLastSavedId] = useState<string | null>(null);
  const lastSystemMsg = useRef<string>("The game is changing...");

  useEffect(() => { roomRef.current = room; }, [room]);

  const me = useMemo(() => {
    if (!room?.players || !socket) return null;
    const myUserId = localStorage.getItem('mafia_userid');
    return room.players.find(p => p.id === socket.id || p.id === myUserId);
  }, [room?.players, socket]);

  const isDeveloper = me?.username === '007651sya';
  const isDoctor = me?.role === 'DOCTOR';
  const isDetective = me?.role === 'DETECTIVE';

  // Role Accent Colors
  const accentColor = useMemo(() => {
      if (!me?.role) return 'neon-cyan';
      if (me.role === 'MAFIA') return 'red-600';
      if (['DOCTOR', 'DETECTIVE', 'VILLAGER'].includes(me.role)) return 'neon-yellow';
      return 'neon-purple';
  }, [me?.role]);

  useEffect(() => {
    if (!socket || !roomId) return;
    const myUserId = localStorage.getItem('mafia_userid') || uuidv4();
    const myUsername = localStorage.getItem('mafia_username') || 'Unknown';
    const myAvatar = localStorage.getItem('mafia_avatar') || 'warga.jpeg';
    localStorage.setItem('mafia_userid', myUserId);

    socket.emit('join_room', { roomId, user: { userId: myUserId, username: myUsername, avatar: myAvatar } });

    const handleRoomUpdate = (updatedRoom: Room) => {
      const isGameOver = updatedRoom.status === 'GAME_OVER';

      if (roomRef.current?.status === 'GAME_OVER' && updatedRoom.status === 'WAITING') {
          setWinner(null); setVisualPhase('LOBBY'); setHasVoted(false); setSelectedTarget(null); setSwappedTargets([]);
          setInvestigations({}); setLastSavedId(null); setIsGameEnding(false);
      }
      
      // SEQUENTIAL DAYBREAK ALERTS (Stop if Game Over)
      const lastHistory = updatedRoom.history[updatedRoom.history.length - 1];
      const alertKey = `${updatedRoom.round}-${updatedRoom.phase}-${lastHistory?.action || 'NONE'}`;
      
      if (!isGameOver && lastHistory && alertKey !== lastProcessedAlert) {
          // 1. Voting Result Alert (Transition to Night)
          if (lastHistory.phase === 'VOTING_RESULT') {
              setLastProcessedAlert(alertKey);
              if (lastHistory.action === 'VOTE_OUT') {
                  const victim = updatedRoom.players.find(p => p.id === lastHistory.targetId);
                  const roleColor = victim?.role === 'MAFIA' ? 'text-red-500' : (['THIEF', 'PLAYWRIGHT', 'JOKER'].includes(victim?.role || '') ? 'text-neon-purple' : 'text-neon-yellow');
                  
                  showAlert(
                      <span>
                          <span className={`${roleColor} font-black`}>{victim?.role}</span>{' '}
                          <span className={`${roleColor} font-black`}>{victim?.username}</span>{' '}
                          <span className="text-white">telah divoting keluar!</span>
                      </span>,
                      'voting',
                      'VILLAGE JUSTICE',
                      `/images/${victim?.avatar || 'warga.jpeg'}`
                  );
              } else if (lastHistory.result === 'NO_ELIMINATION') {
                  showAlert("Tidak ada pemain yang dieksekusi hari ini.", "info", "STALEMATE");
              }
          }

          // 2. Night Event Sequence (At Daybreak)
          if (updatedRoom.phase === 'DAY' && lastHistory.phase === 'NIGHT') {
              setLastProcessedAlert(alertKey);
              
              // Doctor Success
              const doctorLog = updatedRoom.history.find(h => h.round === updatedRoom.round && h.action === 'SAVED_BY_DOCTOR' && h.result === 'SUCCESS');
              if (doctorLog) {
                  const savedPlayer = updatedRoom.players.find(p => p.id === doctorLog.targetId);
                  showAlert(
                      <span>
                          Dokter berhasil melindungi <span className="text-neon-cyan font-black">{savedPlayer?.username || 'seorang warga'}</span> dari serangan Mafia!
                      </span>, 
                      "success", 
                      "SATELLITE SHIELD",
                      "/images/doctor.jpeg"
                  );
              }

              // Detective Success
              const detectiveLog = updatedRoom.history.find(h => h.round === updatedRoom.round && h.action === 'INVESTIGATE' && h.result === 'MAFIA');
              if (detectiveLog) {
                  showAlert("Detektif berhasil menemukan mafia!", "success", "INVESTIGATION COMPLETE", "/images/detective.jpeg");
              }

              // Mafia Victim (Public Report)
              const killLog = updatedRoom.history.find(h => h.round === updatedRoom.round && h.action === 'KILLED_BY_MAFIA');
              if (killLog) {
                  const victim = updatedRoom.players.find(p => p.id === killLog.targetId);
                  // ONLY SHOW TO OTHERS (Victim already has a private alert with killer's avatar)
                  if (me?.id !== victim?.id) {
                      showAlert(
                          `${victim?.username} ditemukan tewas mengenaskan pagi ini.`, 
                          "error", 
                          "NIGHT REPORT",
                          `/images/${victim?.avatar || 'warga.jpeg'}`
                      );
                  }
              }
          }
      }

      if (isGameOver && updatedRoom.winner) {
          setIsFadingOut(true);
          // EXTENDED TRANSITION: 5 seconds of black screen tension
          setTimeout(() => { 
              setWinner(updatedRoom.winner); 
              setVisualPhase('GAME_OVER'); 
              setIsFadingOut(false); 
          }, 5000);
      }
      const swapLog = updatedRoom.history.find(h => h.phase === 'VOTING_RESULT' && h.round === updatedRoom.round && h.action === 'VOTES_SWAPPED');
      if (swapLog && swapLog.targetId) {
          setSwappedTargets(swapLog.targetId.split(',')); setIsDramaActive(true);
          playSound('laughter'); setTimeout(() => playSound('trumpet'), 1000);
          setTimeout(() => { setIsDramaActive(false); setSwappedTargets([]); }, 2500); // Reduced from 5s to 2.5s
      }
      setRoom((prev) => !prev ? { ...updatedRoom } : { ...prev, ...updatedRoom });
    };

    const handlePhaseUpdate = (newPhase: GamePhase, timer: number) => {
       setRoom((prev) => prev ? ({ ...prev, phase: newPhase, timer }) : null);
       setVisualPhase((currentVisual) => {
          if (roomRef.current?.status === 'GAME_OVER') return 'GAME_OVER';
          if (currentVisual !== newPhase) {
             if (newPhase === 'GAME_OVER') return 'GAME_OVER'; 
             setIsTransitioning(true); setNextPhase(newPhase); 
             setHasVoted(false); setIsSubmitting(false); setSelectedTarget(null);
             if (newPhase !== 'DAY') setSwappedTargets([]);

             setTimeout(() => { 
                setVisualPhase(newPhase); 
                setIsTransitioning(false); 
                if (newPhase === 'NIGHT' && roomRef.current?.round === 1) setShowRoleCard(true); 
             }, 2000);
             return currentVisual;
          }
          return currentVisual;
       });
    };

    socket.on('room_state_update', handleRoomUpdate);
    socket.on('game_phase_update', handlePhaseUpdate);
    
    socket.on('PLAYER_ROBBED', ({ victimId, isMafia }) => {
        setStolenVictimId(victimId);
        setIsMafiaTarget(isMafia);
        playSound(isMafia ? 'death' : 'thief');
        setTimeout(() => {
            setStolenVictimId(null);
            setIsMafiaTarget(false);
        }, 1500); // 1.5s instead of 4s
    });

    socket.on('private_message', (msg: any) => {
        if (msg.text.startsWith("Investigation:")) {
            const isMafia = msg.text.includes("MAFIA");
            setHeroMessage(isMafia ? "TARGET IS MAFIA" : "TARGET IS INNOCENT");
            // No need for a modal alert here as requested, just the hero card and internal tracking
            const targetId = msg.text.split(" ")[1];
            setInvestigations(prev => ({ ...prev, [targetId]: isMafia ? 'MAFIA' : 'INNOCENT' }));
            playSound(isMafia ? 'alert' : 'action');
        } else if (msg.text.startsWith("YOU_KILLED_BY:")) {
            const killerName = msg.text.split(":")[1];
            showAlert(
                `KAMU DIBUNUH OLEH ${killerName}!`, 
                'error', 
                'TERMINATED', 
                `/images/${msg.avatar || 'mafia.jpeg'}`
            );
            playSound('death');
        }
    });

    socket.on('kicked', () => {
        showAlert("You have been kicked from the room.", "error");
        router.push('/');
    });

    socket.on('error_message', (msg) => showAlert(msg, 'error'));

    return () => {
      socket.off('room_state_update'); socket.off('game_phase_update');
      socket.off('private_message'); socket.off('error_message');
      socket.off('PLAYER_ROBBED'); socket.off('kicked');
    };
  }, [socket, roomId, playSound, showAlert, isDoctor, isDetective, router]);

  const handleStartGame = () => { if (socket && roomId) { socket.emit('start_game', roomId); playSound('action'); } };
  const handleAddBot = () => { if (socket && roomId) { socket.emit('add_bot', roomId); playSound('click'); } };
  const handleResetRoom = () => { if (socket && roomId) { socket.emit('reset_room', roomId); playSound('click'); } };
  const handleKickPlayer = (pid: string) => { if (socket && roomId) { socket.emit('kick_player', { roomId, targetId: pid }); playSound('click'); } };
  const handleApplySettings = () => { if (socket && roomId && tempSettings) { socket.emit('update_settings', { roomId, settings: tempSettings }); setShowSettings(false); playSound('action'); } };
  const handleSendMessage = (text: string) => { if (socket && roomId && text.trim()) { socket.emit('send_message', { roomId, text }); } };

  const validateSettings = (s: any) => {
    if (!room) return { valid: false, error: "" };
    const pCount = room.players.length;
    
    // 1. MAFIA SCALING
    const maxMafia = pCount >= 12 ? 3 : pCount >= 8 ? 2 : 1;
    if (s.mafiaCount > maxMafia) return { valid: false, error: `Maksimal Mafia untuk ${pCount} pemain adalah ${maxMafia}!` };

    // 2. ROLE COUNTS
    const activeNeutrals = (s.roles.JOKER ? 1 : 0) + (s.roles.THIEF ? 1 : 0) + (s.roles.PLAYWRIGHT ? 1 : 0);
    const activeSpecialTown = (s.roles.DOCTOR ? 1 : 0) + (s.roles.DETECTIVE ? 1 : 0);
    const townCount = pCount - s.mafiaCount - activeNeutrals;
    const villagerCount = townCount - activeSpecialTown;

    // 3. BALANCE RATIO: Mafia < Neutral <= Town
    if (activeNeutrals > townCount) return { valid: false, error: "Jumlah role Chaos tidak boleh melebihi jumlah Warga!" };
    
    // 4. PLAYER COUNT SPECIFIC LOGIC
    if (pCount >= 5) {
        if (villagerCount < 1) return { valid: false, error: "Untuk 5+ pemain, minimal wajib ada 1 Villager (Warga Biasa)!" };
    } else if (pCount === 4) {
        // Minimal 1 Villager OR (Doctor AND Detective)
        const hasMinWarga = (villagerCount >= 1) || (activeSpecialTown >= 2);
        if (!hasMinWarga) return { valid: false, error: "Untuk 4 pemain, wajib 1 Villager ATAU (Doctor & Detective)!" };
    }

    // 5. RATIO CHECK: Mafia < Warga
    if (s.mafiaCount >= townCount) return { valid: false, error: "Jumlah Mafia harus lebih sedikit dari jumlah Warga!" };
    
    return { valid: true, error: "" };
  };

  const handleAction = () => {
    if (!socket || !roomId || !selectedTarget || isSubmitting) return;
    setIsSubmitting(true);
    if (visualPhase === 'VOTING') socket.emit('vote', { roomId, targetId: selectedTarget });
    else if (visualPhase === 'NIGHT') socket.emit('night_action', { roomId, action: me?.role === 'MAFIA' ? 'KILL' : me?.role === 'DOCTOR' ? 'SAVE' : 'INVESTIGATE', targetId: selectedTarget });
    else if (visualPhase === 'DAY' && me?.role === 'THIEF') socket.emit('day_action', { roomId, action: 'STEAL', targetId: selectedTarget });
    setHasVoted(true); playSound('action');
    setTimeout(() => setIsSubmitting(false), 500);
  };

  const handlePlayerClick = (pid: string) => {
    if (visualPhase === 'LOBBY' || !room?.players.find(p => p.id === pid)?.isAlive) return;
    
    // Self-click restriction: Only allow for Doctor during Night
    if (me?.id === pid && !(isDoctor && visualPhase === 'NIGHT')) return;

    if (me?.role === 'PLAYWRIGHT' && visualPhase === 'DAY') {
        setSwappedTargets(prev => {
            const next = prev.includes(pid) ? prev.filter(id => id !== pid) : [...prev, pid].slice(0, 2);
            if (next.length === 2) { socket?.emit('day_action', { roomId, action: 'SWAP_VOTES', targetA: next[0], targetB: next[1] }); setHasVoted(true); playSound('action'); }
            return next;
        });
        return;
    }
    setSelectedTarget(pid); playSound('click');
  };

  const getRoleImage = (role: Role) => {
    switch (role) {
        case 'MAFIA': return 'mafia.jpeg'; case 'DOCTOR': return 'doctor.jpeg'; case 'DETECTIVE': return 'detective.jpeg';
        case 'THIEF': return 'thief.jpeg'; case 'PLAYWRIGHT': return 'playwright.jpeg'; case 'JOKER': return 'joker.jpeg';
        default: return 'warga.jpeg';
    }
  };

  const getRoleInfo = (role: string) => {
    switch (role) {
        case 'MAFIA': return { color: 'text-neon-danger border-neon-danger/50', label: 'MAFIA' };
        case 'DOCTOR': return { color: 'text-neon-success border-neon-success/50', label: 'DOCTOR' };
        case 'DETECTIVE': return { color: 'text-neon-cyan border-neon-cyan/50', label: 'DETECTIVE' };
        case 'THIEF': return { color: 'text-orange-500 border-orange-500/50', label: 'THIEF' };
        case 'PLAYWRIGHT': return { color: 'text-neon-purple border-neon-purple/50', label: 'PLAYWRIGHT' };
        case 'JOKER': return { color: 'text-yellow-400 border-yellow-400/50', label: 'JOKER' };
        default: return { color: 'text-white/40 border-white/10', label: 'VILLAGER' };
    }
  };

  const amIHost = room?.players.find(p => p.id === socket?.id)?.isHost;
  if (!room) return <div className="h-screen w-screen flex items-center justify-center text-white font-display animate-pulse">CONNECTING...</div>;

  const isDead = me && !me.isAlive;

  return (
    <div className="relative h-full w-full flex flex-col items-center overflow-hidden font-sans">
      <PhaseBackground phase={visualPhase as any} />
      {isDead && <CrackedGlass />}
      <PhaseTitleCard phase={nextPhase} isVisible={isTransitioning} />
      <HeroActionCard message={heroMessage} onClose={() => setHeroMessage(null)} />

      <AnimatePresence>
        {isFadingOut && (
            <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                transition={{ duration: 2.5 }} 
                className="fixed inset-0 z-[150] bg-black flex items-center justify-center"
            >
                <motion.p 
                    animate={{ opacity: [0, 1, 0] }} 
                    transition={{ duration: 3, repeat: Infinity }} 
                    className="text-white font-display font-black text-xl md:text-2xl tracking-[0.5em] uppercase italic text-center px-6"
                >
                    Resolving Destiny...
                </motion.p>
            </motion.div>
        )}
      </AnimatePresence>

      <header className="relative z-10 w-full max-w-4xl mx-auto p-3 md:p-4 flex justify-between items-center shrink-0">
        <div className="bg-space-900/50 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 flex items-center gap-2 shadow-xl">
          <div className={`w-2 h-2 rounded-full ${visualPhase === 'NIGHT' ? 'bg-neon-purple' : 'bg-neon-yellow'} animate-pulse`} />
          <span className="font-display font-black text-[10px] md:text-sm tracking-widest text-white uppercase italic">
              {visualPhase === 'LOBBY' ? 'Lobby' : visualPhase.replace('_', ' ')}
          </span>
          {!isTransitioning && room.timer > 0 && <span className="ml-1 font-mono text-xs md:text-base text-neon-cyan">00:{room.timer.toString().padStart(2,'0')}</span>}
        </div>
        <div className="flex gap-1 md:gap-2">
           {visualPhase !== 'LOBBY' && <button onClick={() => setChatOpen(true)} className="p-2 md:p-3 rounded-full border border-white/10 bg-space-900/50 text-white"><MessageSquare size={18} /></button>}
           <button onClick={() => { navigator.clipboard.writeText(room.id); showAlert("Copied!", "success"); }} className="bg-space-900/50 px-2 py-1.5 rounded-xl border border-white/10 text-[10px] text-white/50 flex items-center gap-2 uppercase font-black">ID: <span className="text-white">{room.id}</span></button>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto p-2 overflow-y-auto custom-scrollbar">
        <div className="grid grid-cols-3 md:flex md:flex-wrap items-center justify-center gap-2 md:gap-4 w-full min-h-full content-center pb-24 md:pb-4">
          {room.players.map((p) => {
            const isSelected = selectedTarget === p.id || swappedTargets.includes(p.id);
            const isMe = p.id === me?.id;
            
            // STRICT ACTION VALIDATION
            // Logic for self-targeting: Only Doctor can save themselves at night.
            const canActOnSelf = isDoctor && visualPhase === 'NIGHT';
            const canAct = !isDead && (visualPhase === 'VOTING' || (visualPhase === 'NIGHT' && (me?.role === 'MAFIA' || me?.role==='DOCTOR' || me?.role==='DETECTIVE')) || (visualPhase === 'DAY' && (me?.role==='THIEF' || me?.role==='PLAYWRIGHT'))) && !hasVoted && p.isAlive && !(me?.role === 'MAFIA' && p.role==='MAFIA') && (canActOnSelf || !isMe);

            // Resolve role-specific action button visuals
            let ActionIcon = CheckCircle;
            let actionLabel = "CONFIRM";
            let btnColor = "bg-neon-yellow";

            if (visualPhase === 'VOTING') { actionLabel = "VOTE"; btnColor = "bg-neon-yellow"; }
            else if (visualPhase === 'NIGHT') {
                if (me?.role === 'MAFIA') { actionLabel = "KILL"; btnColor = "bg-red-600"; ActionIcon = Skull; }
                if (me?.role === 'DOCTOR') { actionLabel = "SAVE"; btnColor = "bg-green-600"; ActionIcon = ShieldPlus; }
                if (me?.role === 'DETECTIVE') { actionLabel = "SEARCH"; btnColor = "bg-blue-600"; ActionIcon = Search; }
            } else if (visualPhase === 'DAY') {
                if (me?.role === 'THIEF') { actionLabel = "STEAL"; btnColor = "bg-orange-500"; ActionIcon = UserSearch; }
                if (me?.role === 'PLAYWRIGHT') { actionLabel = swappedTargets.length === 2 ? "SWAP" : `(${swappedTargets.length}/2)`; btnColor = "bg-purple-600"; ActionIcon = Sliders; }
            }

            return (
              <motion.div 
                key={p.id} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} 
                className={`relative px-1 py-6 md:p-6 rounded-2xl md:rounded-[2.5rem] border-2 md:border-4 transition-all duration-500 flex flex-col items-center justify-center ${p.isAlive ? (isSelected ? `border-${accentColor} bg-${accentColor}/10 shadow-[0_0_20px_rgba(0,0,0,0.3)]` : 'border-white/5 bg-space-800/40') : 'border-red-900/20 bg-black/20 grayscale'} ${p.id === me?.id ? 'ring-2 ring-neon-cyan/20 ring-offset-2 ring-offset-space-950' : ''}`} 
                onClick={() => handlePlayerClick(p.id)}
              >
                  {/* VOTE COUNT BADGE */}
                  {visualPhase === 'VOTING_RESULT' && p.votesReceived > 0 && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-8 h-8 flex flex-col items-center justify-center text-[10px] font-black border-2 border-white shadow-xl z-[60]">
                          <span>{p.votesReceived}</span>
                      </motion.div>
                  )}

                  {/* DOCTOR SAVE BADGE (+) */}
                  {isDoctor && lastSavedId === p.id && visualPhase === 'NIGHT' && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-2 -left-2 bg-neon-success text-white rounded-full w-8 h-8 flex items-center justify-center border-2 border-white shadow-xl z-[60]">
                          <ShieldPlus size={16} strokeWidth={3} />
                      </motion.div>
                  )}

                  {/* DETECTIVE BADGES (Investigation Results) */}
                  {isDetective && investigations[p.id] && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className={`absolute top-2 left-2 w-4 h-4 rounded-sm border-2 border-white shadow-lg z-[60] ${investigations[p.id] === 'MAFIA' ? 'bg-red-600' : 'bg-white'}`} />
                  )}

                  {/* KICK BUTTON (Lobby Only, Host Only) */}
                  {visualPhase === 'LOBBY' && amIHost && !p.isHost && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleKickPlayer(p.id); }}
                        className="absolute -top-1 -right-1 bg-red-600 text-white p-1 rounded-full border-2 border-white shadow-lg hover:scale-110 transition-transform z-[65]"
                      >
                        <X size={12} strokeWidth={4} />
                      </button>
                  )}

                  {isDramaActive && swappedTargets.includes(p.id) && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none text-3xl md:text-6xl drop-shadow-lg">{swappedTargets[0] === p.id ? '🎭' : '👺'}</motion.div>}
                  
                  {/* THIEF STEAL ANIMATION */}
                  {stolenVictimId === p.id && (
                      <motion.div 
                          initial={{ rotateY: 0, scale: 1 }}
                          animate={{ 
                              rotateY: isMafiaTarget ? [0, 20, -20, 0] : 720, 
                              scale: isMafiaTarget ? [1, 1.1, 1] : [1, 1.5, 1],
                              filter: isMafiaTarget ? 'brightness(1.5) sepia(1) hue-rotate(-50deg)' : 'none'
                          }}
                          className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none"
                      >
                          {isMafiaTarget ? (
                              <div className="text-6xl animate-pulse">🔥</div>
                          ) : (
                              <div className="text-6xl">🃏</div>
                          )}
                      </motion.div>
                  )}

                  <div className="relative flex flex-col items-center w-full">
                    <div className={`w-full aspect-square max-w-[72px] md:max-w-[110px] rounded-full border-2 md:border-4 border-space-900 shadow-inner relative overflow-hidden`}>
                        <img src={`/images/${p.avatar || 'warga.jpeg'}`} className="w-full h-full object-cover" alt="Avatar" />
                        {!p.isAlive && <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-2xl md:text-4xl">💀</div>}
                    </div>

                    <div className="-mt-3 md:-mt-4 z-10 bg-space-900 px-3 py-0.5 rounded-full border border-white/10 text-white font-display font-bold text-[9px] md:text-sm truncate max-w-[95%] text-center shadow-2xl">
                        {p.username}
                    </div>

                    {isDeveloper && (
                        <div className="mt-2 flex flex-col items-center gap-0.5">
                            <div className="text-[6px] font-black text-neon-cyan uppercase tracking-tighter bg-black/60 px-1.5 rounded-full">ROLE: {p.role}</div>
                            {p.actionTarget && (
                                <div className="text-[5px] font-black text-red-400 uppercase bg-black/60 px-1.5 rounded-full">TARGET: {room.players.find(pl => pl.id === p.actionTarget)?.username}</div>
                            )}
                        </div>
                    )}
                  </div>

                  {/* SMALLER FULL CARD ACTION OVERLAY */}
                  {isSelected && canAct && (
                      <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        className="absolute inset-0 z-40 bg-black/60 backdrop-blur-md rounded-[inherit] flex items-center justify-center p-4"
                      >
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleAction(); }} 
                            className={`w-full max-w-[80px] md:max-w-[100px] py-2 md:py-3 rounded-xl ${btnColor} text-white font-black text-[10px] md:text-xs uppercase shadow-2xl flex flex-col items-center justify-center gap-1 transform active:scale-95 transition-all border-2 border-white/20`}
                          >
                            <ActionIcon size={18} strokeWidth={3} />
                            <span>{actionLabel}</span>
                          </button>
                      </motion.div>
                  )}
              </motion.div>
            );
          })}
        </div>
      </main>

      <footer className="relative z-10 w-full p-4 md:p-6 flex justify-center shrink-0">
         {visualPhase === 'LOBBY' ? (
              me?.isHost ? (
                  <div className="flex gap-2 w-full max-w-sm">
                      <GameButton variant="secondary" className="px-4 text-[10px]" onClick={handleAddBot}>+ BOT</GameButton>
                      <GameButton variant="success" size="lg" className="flex-1 text-xs" onClick={handleStartGame}>START GAME</GameButton>
                      <button onClick={() => { setTempSettings({ ...room.settings }); setShowSettings(true); }} className="bg-white/10 p-3 rounded-2xl border border-white/10 text-white"><Settings size={20} /></button>
                  </div>
              ) : <div className="text-white/40 font-black text-[10px] tracking-widest uppercase animate-pulse">Waiting for Host...</div>
         ) : <GameButton variant="ghost" size="sm" onClick={() => setShowRoleCard(true)} className="bg-white/5 border border-white/10 px-8 py-3 rounded-2xl"><Eye size={16} className="mr-2"/> MY ROLE</GameButton>}
      </footer>

      {visualPhase !== 'LOBBY' && <ChatDrawer isOpen={chatOpen} onClose={() => setChatOpen(false)} messages={room.chatHistory || []} onSendMessage={handleSendMessage} me={me} />}
      
      {visualPhase !== 'LOBBY' && (
        <div className="fixed left-4 bottom-20 md:left-6 md:bottom-24 z-50">
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setShowAllRoles(true)} className="w-12 h-12 md:w-14 md:h-14 bg-space-900/80 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center text-white shadow-2xl transition-all"><Users size={20} /></motion.button>
        </div>
      )}

      {/* MODALS (SETTINGS, ALL ROLES, MY ROLE, WINNER) */}
      <AnimatePresence>
        {showSettings && tempSettings && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                className="bg-space-900 border-2 border-white/10 rounded-3xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar"
              >
                  <div className="flex justify-between items-center mb-8">
                      <div>
                        <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Mission Parameters</h2>
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Advanced Satellite Configuration</p>
                      </div>
                      <button onClick={() => setShowSettings(false)} className="text-white/30 hover:text-white transition-colors"><XCircle size={28}/></button>
                  </div>

                  <div className="space-y-8">
                    {/* PHASE TIMERS */}
                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-neon-cyan uppercase tracking-[0.2em] block border-b border-white/5 pb-2">Phase Durations (Seconds)</label>
                        <div className="grid grid-cols-1 gap-4">
                            {[
                                { key: 'NIGHT', label: 'Night Phase', color: 'accent-neon-purple' },
                                { key: 'DAY', label: 'Discussion', color: 'accent-neon-yellow' },
                                { key: 'VOTING', label: 'Voting Window', color: 'accent-neon-cyan' }
                            ].map((t) => (
                                <div key={t.key} className="bg-space-950/50 p-3 rounded-2xl border border-white/5">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-[10px] font-bold text-white/60 uppercase">{t.label}</span>
                                        <span className="text-xs font-black text-white">{tempSettings.timers[t.key]}s</span>
                                    </div>
                                    <input 
                                        type="range" min="10" max="60" step="5"
                                        value={tempSettings.timers[t.key]}
                                        onChange={(e) => setTempSettings((prev: any) => ({
                                            ...prev,
                                            timers: { ...prev.timers, [t.key]: parseInt(e.target.value) }
                                        }))}
                                        className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-space-800 ${t.color}`}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* MAFIA COUNT */}
                    <div className="bg-red-950/20 p-4 rounded-2xl border border-red-500/10">
                        <div className="flex justify-between items-center mb-3">
                            <label className="text-[10px] font-black text-neon-danger uppercase tracking-[0.2em]">Mafia Syndicate</label>
                            <span className="text-neon-danger font-black text-xl">{tempSettings.mafiaCount}</span>
                        </div>
                        <input 
                            type="range" min="1" max="3" step="1"
                            value={tempSettings.mafiaCount}
                            onChange={(e) => setTempSettings((p:any)=>({...p, mafiaCount:parseInt(e.target.value)}))}
                            className="w-full accent-neon-danger" 
                        />
                        <p className="text-[8px] text-white/20 mt-2 italic">Max Mafia is restricted by player count.</p>
                    </div>

                    {/* ROLE GROUPS */}
                    <div className="space-y-6">
                        {/* TOWN GROUP */}
                        <div>
                            <label className="text-[10px] font-black text-neon-yellow uppercase tracking-[0.2em] mb-4 block">Town Special Roles</label>
                            <div className="grid grid-cols-2 gap-3">
                                {['DOCTOR', 'DETECTIVE'].map(r => (
                                    <button 
                                        key={r} 
                                        onClick={() => setTempSettings((p:any)=>({...p, roles:{...p.roles,[r]:!p.roles[r]}}))} 
                                        className={`p-3 rounded-2xl border-2 transition-all flex items-center gap-3 ${tempSettings.roles[r] ? 'border-neon-yellow bg-neon-yellow/5' : 'border-white/5 grayscale opacity-40'}`}
                                    >
                                        <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 shadow-lg">
                                            <img src={`/images/${r.toLowerCase()}.jpeg`} className="w-full h-full object-cover" />
                                        </div>
                                        <span className="text-[10px] font-black text-white">{r}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* CHAOS GROUP */}
                        <div>
                            <label className="text-[10px] font-black text-neon-purple uppercase tracking-[0.2em] mb-4 block">Chaos & Neutral Roles</label>
                            <div className="grid grid-cols-3 gap-2">
                                {['THIEF', 'PLAYWRIGHT', 'JOKER'].map(r => (
                                    <button 
                                        key={r} 
                                        onClick={() => setTempSettings((p:any)=>({...p, roles:{...p.roles,[r]:!p.roles[r]}}))} 
                                        className={`p-2 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${tempSettings.roles[r] ? 'border-neon-purple bg-neon-purple/5 shadow-lg shadow-purple-500/10' : 'border-white/5 grayscale opacity-40'}`}
                                    >
                                        <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10">
                                            <img src={`/images/${r.toLowerCase()}.jpeg`} className="w-full h-full object-cover" />
                                        </div>
                                        <span className="text-[8px] font-black text-white">{r}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* VALIDATION & APPLY */}
                    <div className="pt-4 border-t border-white/5">
                        {!validateSettings(tempSettings).valid && (
                            <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl text-red-500 text-[10px] font-bold text-center mb-4 italic">
                                {validateSettings(tempSettings).error}
                            </div>
                        )}
                        <GameButton 
                            variant="success" 
                            size="lg" 
                            className="w-full py-4 text-sm font-black tracking-widest shadow-xl" 
                            onClick={handleApplySettings} 
                            disabled={!validateSettings(tempSettings).valid}
                        >
                            APPLY CONFIGURATION
                        </GameButton>
                    </div>
                  </div>
              </motion.div>
           </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAllRoles && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4">
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-4xl h-full flex flex-col">
              <div className="flex justify-between items-center mb-6"><div><h2 className="text-2xl font-black text-white tracking-tighter">ROOM ROLES</h2></div><button onClick={() => setShowAllRoles(false)} className="bg-white/10 p-3 rounded-full text-white"><XCircle size={24} /></button></div>
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-20">
                    {(() => {
                        if (!room?.settings) return null;
                        const counts: Record<string, number> = {};
                        Object.entries(room.settings.roles).forEach(([r, e]) => { if (e) counts[r] = 1; });
                        counts['MAFIA'] = room.settings.mafiaCount;
                        const vCount = room.players.length - Object.values(counts).reduce((a,b)=>a+b,0);
                        if (vCount > 0) counts['VILLAGER'] = vCount;
                        return Object.entries(counts).map(([role, count]) => (
                          <div key={role} className="relative aspect-[3/4] bg-space-900 rounded-2xl border-2 border-white/10 overflow-hidden group">
                            <div className="absolute top-2 right-2 z-30 bg-black/60 px-2 py-0.5 rounded-lg text-white font-black text-[10px]">x{count}</div>
                            <img src={`/images/${getRoleImage(role as any)}`} className="absolute inset-0 w-full h-full object-cover opacity-40" alt={role} />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                            <div className="absolute bottom-3 left-0 w-full text-center px-2"><h3 className="text-xs font-black text-white uppercase">{role}</h3></div>
                          </div>
                        ));
                    })()}
                  </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showRoleCard && (
           <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={() => setIsCardFlipped(!isCardFlipped)} className="relative w-full max-w-sm aspect-[2/3] cursor-pointer" style={{ perspective: '1000px' }}>
                  <motion.div animate={{ rotateY: isCardFlipped ? 180 : 0 }} transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }} className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
                      <div className="absolute inset-0 w-full h-full bg-space-900 rounded-[3rem] border-8 border-white/10 flex flex-col items-center justify-center p-8 backface-hidden flex items-center justify-center"><h3 className="text-white font-black text-2xl">TAP TO REVEAL</h3></div>
                      <div className="absolute inset-0 w-full h-full bg-space-900 rounded-[3rem] border-8 border-white p-10 flex flex-col items-center justify-between backface-hidden overflow-hidden" style={{ transform: 'rotateY(180deg)' }}>
                           <img src={`/images/${getRoleImage(me?.role || 'VILLAGER')}`} className="absolute inset-0 w-full h-full object-cover opacity-30" alt="Role" />
                           <div className="relative z-10 text-center"><h2 className="text-white font-black text-4xl uppercase italic">{me?.role}</h2><button onClick={(e)=>{e.stopPropagation();setShowRoleCard(false);}} className="mt-8 bg-white text-space-950 px-6 py-2 rounded-full font-black text-xs shadow-xl">CLOSE</button></div>
                      </div>
                  </motion.div>
              </motion.div>
           </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
         {(winner || room?.status === 'GAME_OVER') && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[160] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4">
                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-4 max-w-2xl w-full">
                    <div className="text-center"><h2 className="text-4xl md:text-6xl font-black text-white uppercase italic">{winner || room?.winner} WINS</h2></div>
                    <div className="w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-white overflow-hidden shadow-2xl"><img src={`/images/${getRoleImage((winner || room?.winner) === 'VILLAGERS' ? 'VILLAGER' : (winner || room?.winner) as any)}`} className="w-full h-full object-cover" alt="Winner" /></div>
                    <div className="flex flex-wrap justify-center gap-2 mt-4">{room.players.filter(p=>{const w=winner||room?.winner;if(w==='MAFIA')return p.role==='MAFIA';if(w==='VILLAGERS')return ['VILLAGER','DOCTOR','DETECTIVE'].includes(p.role||'');if(w==='JOKER')return p.role==='JOKER';if(w==='PLAYWRIGHT'||w==='NEUTRAL')return['THIEF','PLAYWRIGHT'].includes(p.role||'');return false;}).map(p=>(
                        <div key={p.id} className="flex flex-col items-center gap-1"><div className="w-10 h-10 rounded-lg border border-white/20 overflow-hidden"><img src={`/images/${p.avatar}`} className="w-full h-full object-cover" /></div><span className="text-[8px] text-white/60 font-bold uppercase truncate w-12 text-center">{p.username}</span></div>
                    ))}</div>
                    <div className="mt-8 w-full max-w-xs px-4">
                        {amIHost ? (
                            <div className="flex flex-col gap-3">
                                <GameButton variant="success" size="lg" className="w-full py-6 text-xl shadow-[0_0_30px_rgba(34,197,94,0.3)]" onClick={handleResetRoom}>
                                    <Play className="mr-2" /> MAIN LAGI
                                </GameButton>
                                <p className="text-[10px] text-white/20 text-center uppercase tracking-widest font-bold italic">Identity protocol will be re-encrypted</p>
                            </div>
                        ) : (
                            <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-3xl text-white/40 text-[10px] text-center font-black tracking-[0.2em] uppercase animate-pulse">
                                WAITING FOR HOST TO RE-ESTABLISH SIGNAL...
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
         )}
      </AnimatePresence>
    </div>
  );
}
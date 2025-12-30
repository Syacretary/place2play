"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Eye, Lock } from "lucide-react";

interface Message {
  id: string;
  sender: string;
  text: string;
  type: 'chat' | 'system' | 'private';
  timestamp: number;
}

interface ChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  messages: Message[];
  onSendMessage: (text: string) => void;
  myUsername?: string;
  isDead?: boolean;
}

export default function ChatDrawer({ isOpen, onClose, messages, onSendMessage, myUsername, isDead }: ChatDrawerProps) {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && !isDead) {
      onSendMessage(inputText);
      setInputText("");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
          />

          {/* Drawer */}
          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 20 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-space-900 border-l border-white/10 z-[101] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-space-950/50">
              <h2 className="font-display font-bold text-xl text-white tracking-wider">COMMS</h2>
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-white/30 italic mt-10">No signals detected...</div>
              )}
              
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex flex-col ${msg.type === 'system' ? 'items-center' : msg.sender === myUsername ? 'items-end' : 'items-start'}`}
                >
                  {/* System Message */}
                  {msg.type === 'system' && (
                    <div className="bg-white/10 px-3 py-1 rounded-full text-xs font-bold text-neon-yellow uppercase tracking-widest mb-2 border border-neon-yellow/30 text-center">
                      {msg.text}
                    </div>
                  )}

                  {/* Private Message (Detective) */}
                  {msg.type === 'private' && (
                     <div className="bg-neon-purple/20 border border-neon-purple text-neon-purple px-4 py-3 rounded-2xl max-w-[85%] mb-2 relative overflow-hidden">
                       <p className="text-sm font-bold">{msg.text}</p>
                     </div>
                  )}

                  {/* Chat Message */}
                  {msg.type === 'chat' && (
                    <div className={`max-w-[80%] ${msg.sender === myUsername ? 'bg-neon-cyan/20 text-cyan-100 rounded-tr-none' : 'bg-space-800 text-white rounded-tl-none'} px-4 py-2 rounded-2xl border border-white/5`}>
                      {msg.sender !== myUsername && (
                        <div className="text-[10px] font-bold text-white/50 mb-1 uppercase tracking-wider">{msg.sender}</div>
                      )}
                      <p className="text-sm break-words">{msg.text}</p>
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSubmit} className="p-4 bg-space-950/50 border-t border-white/10">
              <div className="relative">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={isDead ? "Signal Lost. (Dead)" : "Broadcast message..."}
                  disabled={isDead}
                  className={`w-full bg-space-800 text-white placeholder:text-white/30 rounded-xl py-3 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-neon-cyan border border-white/10 transition-all ${isDead ? 'opacity-50 cursor-not-allowed' : ''}`}
                  maxLength={100}
                />
                <button 
                  type="submit"
                  disabled={!inputText.trim() || isDead} 
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-neon-cyan text-space-950 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-110 transition-all"
                >
                  {isDead ? <Lock size={16}/> : <Send size={16} strokeWidth={3} />}
                </button>
              </div>
            </form>

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
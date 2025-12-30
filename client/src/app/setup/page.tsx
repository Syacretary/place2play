'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { saveUserProfile, getUserProfile } from '@/utils/storage';

const AVATARS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮'];

export default function SetupPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);

  useEffect(() => {
    // If already has profile, pre-fill
    const profile = getUserProfile();
    if (profile) {
      setUsername(profile.username);
      setSelectedAvatar(profile.avatar);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    saveUserProfile(username, selectedAvatar);
    router.push('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark text-white p-4">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-center mb-8 text-secondary">Setup Profile</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Choose Avatar</label>
            <div className="grid grid-cols-6 gap-2">
              {AVATARS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedAvatar(emoji)}
                  className={`text-2xl p-2 rounded-lg transition-all ${
                    selectedAvatar === emoji 
                      ? 'bg-secondary transform scale-110 shadow-lg' 
                      : 'bg-white/5 hover:bg-white/20'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-secondary transition-all"
              placeholder="Enter your name..."
              required
              maxLength={12}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-primary hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg transform active:scale-95"
          >
            Let's Play! 🚀
          </button>
        </form>
      </div>
    </div>
  );
}

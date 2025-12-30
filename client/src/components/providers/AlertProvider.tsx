"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import GameAlert from "../ui/GameAlert";
import { Player } from "@/types";

type AlertType = 'error' | 'info' | 'success' | 'voting';

interface AlertData {
  id: number;
  message: React.ReactNode;
  type: AlertType;
  title: string;
  image?: string;
  votes?: Record<string, number>;
  players?: Player[];
}

interface AlertContextType {
  showAlert: (message: React.ReactNode, type?: AlertType, title?: string, image?: string, votes?: Record<string, number>, players?: Player[]) => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<AlertData[]>([]);
  const [currentAlert, setCurrentAlert] = useState<AlertData | null>(null);

  const showAlert = (msg: React.ReactNode, alertType: AlertType = 'info', alertTitle?: string, alertImage?: string, voteData?: Record<string, number>, playerData?: Player[]) => {
    const newAlert: AlertData = {
      id: Date.now() + Math.random(),
      message: msg,
      type: alertType,
      title: alertTitle || (alertType === 'error' ? 'ERROR' : alertType === 'voting' ? 'EXECUTION' : 'NOTICE'),
      image: alertImage,
      votes: voteData,
      players: playerData,
    };
    setQueue((prev) => [...prev, newAlert]);
  };

  useEffect(() => {
    if (!currentAlert && queue.length > 0) {
      setCurrentAlert(queue[0]);
      setQueue((prev) => prev.slice(1));
    }
  }, [queue, currentAlert]);

  const closeAlert = () => {
    setCurrentAlert(null);
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <GameAlert 
        isOpen={!!currentAlert} 
        message={currentAlert?.message || ""} 
        title={currentAlert?.title} 
        type={currentAlert?.type || 'info'} 
        image={currentAlert?.image}
        votes={currentAlert?.votes}
        players={currentAlert?.players}
        onClose={closeAlert} 
      />
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);
  if (context === undefined) {
    throw new Error("useAlert must be used within an AlertProvider");
  }
  return context;
}
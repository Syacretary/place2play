"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface GameButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
}

export default function GameButton({ 
  children, 
  className, 
  variant = 'primary', 
  size = 'md',
  isLoading,
  ...props 
}: GameButtonProps) {
  
  const variants = {
    primary: "bg-neon-yellow text-space-950 border-b-4 border-yellow-600 hover:brightness-110 active:border-b-0 active:translate-y-1",
    secondary: "bg-space-800 text-white border-b-4 border-space-950 hover:bg-space-700 active:border-b-0 active:translate-y-1",
    danger: "bg-neon-danger text-white border-b-4 border-red-900 hover:brightness-110 active:border-b-0 active:translate-y-1",
    success: "bg-neon-success text-space-950 border-b-4 border-green-700 hover:brightness-110 active:border-b-0 active:translate-y-1",
    ghost: "bg-transparent text-white/70 hover:text-white hover:bg-white/10 border-b-0",
  };

  const sizes = {
    sm: "px-3 py-1 text-sm font-bold rounded-xl",
    md: "px-6 py-3 text-base font-bold rounded-2xl",
    lg: "px-8 py-4 text-xl font-black rounded-2xl",
    xl: "px-10 py-6 text-2xl font-black rounded-3xl",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        "relative transition-all duration-75 flex items-center justify-center gap-2 outline-none font-display uppercase tracking-wider",
        variants[variant],
        sizes[size],
        isLoading && "opacity-70 cursor-not-allowed",
        className
      )}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-4 border-current border-t-transparent rounded-full animate-spin" />
      ) : children}
    </motion.button>
  );
}
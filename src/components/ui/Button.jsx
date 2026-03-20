import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export default function Button({ 
  children, 
  variant = 'primary', 
  className,
  ...props 
}) {
  const base = "inline-flex items-center justify-center font-bold rounded-xl transition-all duration-200 outline-none disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-primary text-white hover:bg-[#20639B] shadow-sm hover:shadow-[0_8px_20px_-6px_rgba(41,116,183,0.5)]",
    accent: "bg-accent text-white hover:bg-[#d97c19] shadow-sm hover:shadow-[0_8px_20px_-6px_rgba(239,146,36,0.5)]",
    success: "bg-success text-white hover:bg-[#859c2c] shadow-sm hover:shadow-[0_8px_20px_-6px_rgba(151,177,52,0.5)]",
    outline: "border-2 border-border text-text hover:border-primary hover:text-primary bg-transparent",
    ghost: "bg-transparent text-muted hover:text-text hover:bg-surface",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-sm hover:shadow-[0_8px_20px_-6px_rgba(239,68,68,0.5)]"
  };

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={cn(base, variants[variant], 'px-4 py-2.5 text-sm', className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}

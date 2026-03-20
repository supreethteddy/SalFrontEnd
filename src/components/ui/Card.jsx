import React from 'react';
import { cn } from '../../utils/cn';
import { motion } from 'framer-motion';

export default function Card({ className, children, animate = false, accentColor, ...props }) {
  const Component = animate ? motion.div : 'div';
  const animationProps = animate ? {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4 }
  } : {};

  return (
    <Component
      className={cn(
        "bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-border transition-shadow hover:shadow-md relative overflow-hidden",
        className
      )}
      {...animationProps}
      {...props}
    >
      {accentColor && (
        <div 
          className="absolute left-0 top-0 bottom-0 w-1.5" 
          style={{ backgroundColor: accentColor }} 
        />
      )}
      {children}
    </Component>
  );
}

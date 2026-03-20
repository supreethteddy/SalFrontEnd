import React from 'react';
import { cn } from '../../utils/cn';

export default function Badge({ children, variant = 'default', className }) {
  const variants = {
    default: "bg-surface text-text border-border",
    success: "bg-[#f0f9e8] text-success border-[#dcedb9]",
    warning: "bg-[#fff6ea] text-accent border-[#fce3c5]",
    danger: "bg-red-50 text-red-600 border-red-200",
    primary: "bg-[#eaf4fc] text-primary border-[#cde0f5]"
  };

  return (
    <span className={cn(
      "px-2.5 py-1 rounded-full text-xs font-bold border inline-flex items-center justify-center whitespace-nowrap",
      variants[variant] || variants.default,
      className
    )}>
      {children}
    </span>
  );
}

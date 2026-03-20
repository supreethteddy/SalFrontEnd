import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * Custom Select / Dropdown component.
 *
 * Props:
 *  - label        (string)   optional label above the select
 *  - value        (string)   controlled value
 *  - onChange     (fn)       called with the selected option's value string
 *  - options      (array)    [{ value, label }] — required
 *  - placeholder  (string)   text shown when nothing is selected
 *  - className    (string)   extra classes for the trigger button wrapper
 */
export default function Select({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  className,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selected = options.find((o) => o.value === value);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={cn('flex flex-col gap-1.5 w-full', className)} ref={containerRef}>
      {label && (
        <label className="text-sm font-semibold text-text">{label}</label>
      )}

      {/* Trigger */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen((o) => !o)}
          className={cn(
            'w-full flex items-center justify-between px-4 py-3 rounded-xl border bg-surface text-text font-medium text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50',
            isOpen
              ? 'border-primary ring-2 ring-primary/30'
              : 'border-border hover:border-primary/50'
          )}
        >
          <span className={cn(!selected && 'text-muted')}>
            {selected ? selected.label : placeholder}
          </span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
          >
            <ChevronDown size={16} className="text-muted shrink-0" />
          </motion.div>
        </button>

        {/* Dropdown Panel */}
        <AnimatePresence>
          {isOpen && (
            <motion.ul
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="absolute z-[200] left-0 right-0 mt-1.5 bg-white border border-border rounded-xl shadow-lg overflow-hidden py-1"
            >
              {options.map((option) => {
                const isActive = option.value === value;
                return (
                  <li key={option.value}>
                    <button
                      type="button"
                      onClick={() => handleSelect(option.value)}
                      className={cn(
                        'w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium transition-colors duration-150 text-left',
                        isActive
                          ? 'bg-primary/5 text-primary font-bold'
                          : 'text-text hover:bg-surface'
                      )}
                    >
                      <span>{option.label}</span>
                      {isActive && (
                        <Check size={15} className="text-primary shrink-0" />
                      )}
                    </button>
                  </li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

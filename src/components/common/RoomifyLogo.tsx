import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface RoomifyLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dark' | 'light';
  onClick?: () => void;
}

export const RoomifyLogo: React.FC<RoomifyLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'dark',
  onClick,
}) => {
  const prefersReduced = useReducedMotion();
  const sizeClass =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-xl';
  const iconSize = size === 'lg' ? 28 : size === 'sm' ? 20 : 24;
  const textColor = variant === 'light' ? 'text-white' : 'text-[#181A1F]';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={prefersReduced ? undefined : { scale: 1.03 }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      className={`group inline-flex items-center gap-2 font-display font-extrabold tracking-tight select-none ${
        onClick ? 'cursor-pointer' : 'cursor-default'
      } ${textColor} ${sizeClass} ${className}`}
    >
      {/* Animated Architectural Isometric Cube Emblem */}
      <motion.svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        animate={prefersReduced ? undefined : { rotate: [0, 2, 0, -2, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.path
          d="M16 3L28 9.8V22.2L16 29L4 22.2V9.8L16 3Z"
          fill={variant === 'light' ? 'rgba(152,216,190,0.18)' : '#E2F6ED'}
          stroke="#48A983"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M16 3V16M16 16L28 9.8M16 16L4 9.8M16 16V29"
          stroke={variant === 'light' ? '#98D8BE' : '#2B423A'}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <motion.circle
          cx="16"
          cy="16"
          r="2.6"
          fill="#48A983"
          animate={prefersReduced ? undefined : { scale: [1, 1.25, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.svg>

      <span className="inline-flex items-baseline">
        <span>Roomify</span>
        <motion.span
          className="text-[#48A983] inline-block"
          animate={prefersReduced ? undefined : { y: [0, -2, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          .
        </motion.span>
      </span>
    </motion.button>
  );
};

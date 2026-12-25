import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FurnitureElementType, RoomProject } from '../../types/roomify';

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  open,
  onClose,
  children,
  maxWidthClass = 'max-w-md',
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#181A1F]/30 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.22 }}
          onClick={onClose}
        >
          <motion.div
            className={`w-full ${maxWidthClass} bg-white rounded-3xl shadow-2xl border border-black/5 overflow-hidden`}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface TransitionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'mint' | 'dark' | 'outline';
  children: React.ReactNode;
}

export const TransitionButton: React.FC<TransitionButtonProps> = ({
  variant = 'mint',
  children,
  className = '',
  disabled,
  ...rest
}) => {
  const prefersReduced = useReducedMotion();
  const baseStyles =
    variant === 'dark'
      ? 'bg-[#181A1F] hover:bg-[#272B33] text-white'
      : variant === 'outline'
      ? 'bg-white hover:bg-[#F7F8F9] text-[#181A1F] border border-black/10'
      : 'bg-[#98D8BE] hover:bg-[#82CCA9] text-[#181A1F]';

  return (
    <motion.button
      whileHover={prefersReduced || disabled ? undefined : { scale: 1.02, y: -1 }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      disabled={disabled}
      className={`group relative overflow-hidden inline-flex items-center justify-center gap-2 font-semibold transition-colors cursor-pointer disabled:opacity-60 ${baseStyles} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {/* Specular shimmer sweep on hover */}
      <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
};

export const ProductStudioPreview: React.FC<{ type: FurnitureElementType; className?: string }> = ({
  type,
  className = 'w-16 h-14',
}) => {
  return (
    <svg viewBox="0 0 96 76" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="48" cy="64" rx="30" ry="6" fill="rgba(24,26,31,0.08)" />
      {type === 'sofa' && (
        <>
          <rect x="14" y="34" width="68" height="22" rx="6" fill="#4E5B56" />
          <rect x="18" y="22" width="60" height="16" rx="5" fill="#5D6C66" />
          <rect x="12" y="30" width="10" height="24" rx="4" fill="#3F4B46" />
          <rect x="74" y="30" width="10" height="24" rx="4" fill="#3F4B46" />
          <rect x="24" y="26" width="14" height="11" rx="3" fill="#D9E5DF" />
          <rect x="58" y="26" width="14" height="11" rx="3" fill="#C9A882" />
          <rect x="20" y="56" width="4" height="7" rx="1.5" fill="#6E4C32" />
          <rect x="72" y="56" width="4" height="7" rx="1.5" fill="#6E4C32" />
        </>
      )}
      {type === 'armchair' && (
        <>
          <path d="M24 24C24 18 72 18 72 24V44H24V24Z" fill="#C97B49" />
          <rect x="26" y="38" width="44" height="14" rx="5" fill="#B56838" />
          <rect x="30" y="52" width="4" height="10" rx="1.5" fill="#6E4C32" />
          <rect x="62" y="52" width="4" height="10" rx="1.5" fill="#6E4C32" />
        </>
      )}
      {type === 'coffee-table' && (
        <>
          <ellipse cx="48" cy="36" rx="32" ry="10" fill="#EFEBE3" stroke="#DCD5C9" strokeWidth="1.5" />
          <rect x="30" y="42" width="10" height="18" rx="3" fill="#B88F64" />
          <rect x="56" y="42" width="10" height="18" rx="3" fill="#B88F64" />
          <rect x="36" y="29" width="14" height="5" rx="1.5" fill="#2B423A" />
          <rect x="54" y="24" width="6" height="10" rx="2" fill="#EAE7E0" />
        </>
      )}
      {type === 'bed' && (
        <>
          <rect x="18" y="16" width="60" height="26" rx="4" fill="#4A5550" />
          <rect x="20" y="34" width="56" height="22" rx="4" fill="#F4F2EC" />
          <rect x="20" y="42" width="56" height="16" rx="4" fill="#CFE8DC" />
          <rect x="25" y="28" width="20" height="9" rx="3" fill="#FFFFFF" />
          <rect x="51" y="28" width="20" height="9" rx="3" fill="#FFFFFF" />
        </>
      )}
      {type === 'plant' && (
        <>
          <path d="M36 44H60L56 62H40L36 44Z" fill="#EAE7E0" stroke="#D1CCC2" />
          <path d="M48 44V26" stroke="#6E4C32" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="38" cy="28" rx="9" ry="5" transform="rotate(-25 38 28)" fill="#457653" />
          <ellipse cx="58" cy="26" rx="9" ry="5" transform="rotate(25 58 26)" fill="#5C8D67" />
          <ellipse cx="48" cy="18" rx="7" ry="10" fill="#457653" />
        </>
      )}
      {type === 'pendant-light' && (
        <>
          <line x1="48" y1="6" x2="48" y2="28" stroke="#24282C" strokeWidth="2" />
          <rect x="44" y="26" width="8" height="6" rx="2" fill="#D4AF6A" />
          <path d="M28 48L42 30H54L68 48H28Z" fill="#24282C" />
          <circle cx="48" cy="50" r="5" fill="#FFE099" />
        </>
      )}
      {type === 'window' && (
        <>
          <rect x="22" y="12" width="52" height="50" rx="2" fill="#FFFDF7" stroke="#24282C" strokeWidth="3" />
          <line x1="48" y1="12" x2="48" y2="62" stroke="#24282C" strokeWidth="2" />
          <line x1="22" y1="37" x2="74" y2="37" stroke="#24282C" strokeWidth="2" />
          <rect x="18" y="10" width="60" height="4" rx="1" fill="#B88F64" />
        </>
      )}
      {type === 'desk' && (
        <>
          <rect x="18" y="34" width="60" height="6" rx="2" fill="#B88F64" />
          <rect x="22" y="40" width="4" height="22" fill="#24282C" />
          <rect x="70" y="40" width="4" height="22" fill="#24282C" />
          <rect x="34" y="16" width="28" height="16" rx="2" fill="#24282C" />
          <rect x="36" y="18" width="24" height="12" fill="#E2F6ED" />
        </>
      )}
      {type === 'bookshelf' && (
        <>
          <rect x="18" y="26" width="60" height="28" rx="3" fill="#6E4C32" />
          <line x1="48" y1="26" x2="48" y2="54" stroke="#472E1B" strokeWidth="1.5" />
          <rect x="24" y="54" width="3" height="8" fill="#D4AF6A" />
          <rect x="69" y="54" width="3" height="8" fill="#D4AF6A" />
        </>
      )}
      {type === 'rug' && (
        <rect x="14" y="26" width="68" height="32" rx="4" fill="#D6C7B2" stroke="#B8A58D" strokeWidth="2" strokeDasharray="3 2" />
      )}
    </svg>
  );
};

export const ProjectThumbnail: React.FC<{ project: RoomProject; className?: string }> = ({
  project,
  className = 'w-full h-44',
}) => {
  if (project.thumbnailDataUrl) {
    return (
      <img
        src={project.thumbnailDataUrl}
        alt={project.title}
        className={`object-cover bg-[#F4F6F7] ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative overflow-hidden roomify-grid-bg flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 240 160"
        className="w-4/5 h-4/5 drop-shadow-md"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <ellipse cx="120" cy="108" rx="84" ry="34" stroke="#98D8BE" strokeWidth="1.5" strokeDasharray="3 3" />
        <polygon points="120,76 184,104 120,134 56,104" fill="#C9A276" stroke="#8C6640" strokeWidth="1" />
        <polygon points="56,104 56,46 120,18 120,76" fill="#EAE8E3" stroke="#D5D2CA" strokeWidth="1" />
        <polygon points="120,76 120,18 184,46 184,104" fill="#DFDDD6" stroke="#CCC9C0" strokeWidth="1" />
        <polygon points="56,104 56,84 120,56 120,76" fill="#355146" opacity="0.88" />
        <polygon points="120,76 120,56 184,84 184,104" fill="#2A4239" opacity="0.88" />
        <polygon points="72,72 72,44 106,29 106,57" fill="#FFFDF5" stroke="#4A5158" strokeWidth="1.5" />
        <polygon points="94,102 124,88 144,97 114,111" fill="#4E5B56" />
        <circle cx="72" cy="96" r="7" fill="#457653" />
      </svg>
      <span className="absolute bottom-2.5 right-2.5 text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/90 text-[#181A1F] border border-black/5">
        {project.rooms[0]?.width || 230}×{project.rooms[0]?.length || 230} cm
      </span>
    </div>
  );
};

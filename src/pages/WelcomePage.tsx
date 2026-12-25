import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { RoomifyLogo } from '../components/common/RoomifyLogo';
import { Room3DCanvas } from '../components/three/Room3DCanvas';
import { buildDefaultRoomConfig } from '../data/catalog';
import { UserProfile } from '../types/roomify';

interface WelcomePageProps {
  user: UserProfile;
  onContinue: () => void;
}

export const WelcomePage: React.FC<WelcomePageProps> = ({ user, onContinue }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const previewRoom = useMemo(
    () => buildDefaultRoomConfig('Signature Sanctuary', 'Living Room', 240, 240, 185, 'Modern Mint', true),
    []
  );

  useEffect(() => {
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.welcome-stagger',
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.14,
          ease: 'power3.out',
        }
      );

      gsap.fromTo(
        '.welcome-3d-stage',
        { opacity: 0, scale: 0.92 },
        {
          opacity: 1,
          scale: 1,
          duration: 1.0,
          delay: 0.25,
          ease: 'power3.out',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const firstName = user.fullName.split(' ')[0] || user.fullName;

  return (
    <div
      ref={containerRef}
      className="min-h-screen w-full roomify-grid-bg flex flex-col justify-between p-6 sm:p-10 overflow-hidden"
    >
      <div className="flex items-center justify-between max-w-6xl w-full mx-auto">
        <RoomifyLogo size="lg" />
        <span className="text-xs font-medium px-3.5 py-1.5 rounded-full roomify-panel text-[#358767]">
          Studio Initialized
        </span>
      </div>

      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto py-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="welcome-stagger inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E2F6ED] text-[#358767] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Hello, {firstName}
          </div>

          <h1 className="welcome-stagger text-4xl sm:text-5xl font-display font-bold tracking-tight text-[#181A1F] leading-[1.1]">
            Welcome to Roomify
          </h1>

          <p className="welcome-stagger text-lg sm:text-xl text-[#4B5563] font-normal">
            Let&apos;s design something extraordinary.
          </p>

          <p className="welcome-stagger text-sm text-[#6B7280] leading-relaxed">
            Your private 3D studio is ready. Next, let’s configure your first room’s dimensions, architectural style, and palette.
          </p>

          <div className="welcome-stagger pt-2">
            <motion.button
              whileHover={prefersReduced ? undefined : { scale: 1.02 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              onClick={onContinue}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-[#98D8BE] hover:bg-[#82CCA9] text-[#181A1F] font-semibold text-sm px-6 py-4 shadow-md transition-colors cursor-pointer"
            >
              Configure Your First Room
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        <motion.div
          layoutId="roomify-preview-stage"
          className="welcome-3d-stage lg:col-span-7 h-[360px] sm:h-[460px] rounded-3xl roomify-panel overflow-hidden relative"
        >
          <Room3DCanvas room={previewRoom} interactive={true} autoRotate={true} />
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
            <span className="px-3 py-1.5 rounded-full bg-white/90 backdrop-blur text-xs font-medium text-[#181A1F] border border-black/5">
              Interactive 3D Preview — Drag to orbit
            </span>
          </div>
        </motion.div>
      </div>

      <div className="max-w-6xl w-full mx-auto text-center text-xs text-[#6B7280]">
        Roomify Studio • Mint Architectural Edition
      </div>
    </div>
  );
};

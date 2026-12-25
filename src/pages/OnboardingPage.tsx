import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Layers, Maximize2, Palette, Sparkles } from 'lucide-react';
import { RoomifyLogo } from '../components/common/RoomifyLogo';
import { Room3DCanvas } from '../components/three/Room3DCanvas';
import {
  buildDefaultRoomConfig,
  COLOR_THEMES,
  DESIGN_STYLES,
} from '../data/catalog';
import {
  ColorTheme,
  DesignStyle,
  RoomProject,
  RoomType,
  UserProfile,
} from '../types/roomify';

interface OnboardingPageProps {
  user: UserProfile;
  onCreateProject: (project: RoomProject) => void;
  onSkipToDashboard: () => void;
}

const ROOM_TYPES: RoomType[] = [
  'Living Room',
  'Bedroom',
  'Kitchen',
  'Office',
  'Custom Room',
];

export const OnboardingPage: React.FC<OnboardingPageProps> = ({
  user,
  onCreateProject,
  onSkipToDashboard,
}) => {
  const prefersReduced = useReducedMotion();
  const [title, setTitle] = useState('My First Room');
  const [roomType, setRoomType] = useState<RoomType>('Living Room');
  const [width, setWidth] = useState(230);
  const [length, setLength] = useState(230);
  const [height, setHeight] = useState(180);
  const [style, setStyle] = useState<DesignStyle>(user.preferredStyle || 'Modern Mint');
  const [colorTheme, setColorTheme] = useState<ColorTheme>(user.colorTheme || 'Mint Sanctuary');
  const [startWithSample, setStartWithSample] = useState(true);

  const liveRoom = useMemo(
    () => buildDefaultRoomConfig(title || roomType, roomType, width, length, height, style, startWithSample),
    [title, roomType, width, length, height, style, startWithSample]
  );

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const project: RoomProject = {
      id: 'proj_' + Math.random().toString(36).slice(2, 10),
      userId: user.id,
      title: title.trim() || `${roomType} Studio`,
      roomType,
      style,
      colorTheme,
      isSavedDesign: false,
      rooms: [liveRoom],
      activeRoomId: liveRoom.id,
      lastEditedAt: now,
      createdAt: now,
    };
    onCreateProject(project);
  };

  return (
    <div className="min-h-screen w-full roomify-grid-bg p-4 sm:p-8 flex flex-col">
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between mb-6">
        <RoomifyLogo size="lg" />
        <button
          type="button"
          onClick={onSkipToDashboard}
          className="text-xs font-medium text-[#6B7280] hover:text-[#181A1F] px-3.5 py-2 rounded-xl hover:bg-white/70 transition-colors cursor-pointer"
        >
          Go to Dashboard →
        </button>
      </header>

      <main className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">
        {/* Left Configuration Form */}
        <motion.form
          onSubmit={handleLaunch}
          initial={prefersReduced ? false : { opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 roomify-panel rounded-3xl p-6 sm:p-8 space-y-6"
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#358767]">
              Room Setup
            </span>
            <h1 className="text-2xl font-display font-bold text-[#181A1F] mt-1">
              Create your space
            </h1>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#181A1F] mb-1.5">
              Project Name
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Villa Living Room"
              className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-4 py-2.5 text-sm text-[#181A1F] focus:bg-white focus:border-[#48A983] focus:outline-none"
            />
          </div>

          {/* Room Type */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#181A1F] mb-2">
              <Layers className="w-3.5 h-3.5 text-[#48A983]" />
              Room Type
            </label>
            <div className="flex flex-wrap gap-2">
              {ROOM_TYPES.map((rt) => {
                const active = roomType === rt;
                return (
                  <button
                    key={rt}
                    type="button"
                    onClick={() => setRoomType(rt)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[#98D8BE] text-[#181A1F] font-semibold shadow-sm'
                        : 'bg-[#F7F8F9] text-[#4B5563] hover:bg-[#ECEEF1]'
                    }`}
                  >
                    {rt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dimensions */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#181A1F] mb-2">
              <Maximize2 className="w-3.5 h-3.5 text-[#48A983]" />
              Dimensions (cm)
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <span className="block text-[11px] text-[#6B7280] mb-1">Width</span>
                <input
                  type="number"
                  min={140}
                  max={600}
                  value={width}
                  onChange={(e) => setWidth(Math.max(140, Math.min(600, Number(e.target.value) || 200)))}
                  className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-3 py-2 text-sm font-medium text-[#181A1F] focus:bg-white focus:border-[#48A983] focus:outline-none"
                />
              </div>
              <div>
                <span className="block text-[11px] text-[#6B7280] mb-1">Length</span>
                <input
                  type="number"
                  min={140}
                  max={600}
                  value={length}
                  onChange={(e) => setLength(Math.max(140, Math.min(600, Number(e.target.value) || 200)))}
                  className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-3 py-2 text-sm font-medium text-[#181A1F] focus:bg-white focus:border-[#48A983] focus:outline-none"
                />
              </div>
              <div>
                <span className="block text-[11px] text-[#6B7280] mb-1">Height</span>
                <input
                  type="number"
                  min={120}
                  max={400}
                  value={height}
                  onChange={(e) => setHeight(Math.max(120, Math.min(400, Number(e.target.value) || 180)))}
                  className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-3 py-2 text-sm font-medium text-[#181A1F] focus:bg-white focus:border-[#48A983] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Design Style */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#181A1F] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#48A983]" />
              Interior Design Style
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DESIGN_STYLES.map((s) => {
                const active = style === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStyle(s.id)}
                    className={`text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#F2FBF7] border-[#48A983] shadow-sm'
                        : 'bg-white border-black/8 hover:border-black/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#181A1F]">{s.id}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#358767]" />}
                    </div>
                    <p className="text-[11px] text-[#6B7280] mt-0.5 line-clamp-1">{s.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Theme */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#181A1F] mb-2">
              <Palette className="w-3.5 h-3.5 text-[#48A983]" />
              Color Theme
            </label>
            <div className="grid grid-cols-2 gap-2">
              {COLOR_THEMES.map((ct) => {
                const active = colorTheme === ct.id;
                return (
                  <button
                    key={ct.id}
                    type="button"
                    onClick={() => setColorTheme(ct.id)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                      active ? 'bg-[#F2FBF7] border-[#48A983]' : 'bg-white border-black/8'
                    }`}
                  >
                    <span className="text-xs font-medium text-[#181A1F]">{ct.id}</span>
                    <div className="flex -space-x-1">
                      {ct.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-4 h-4 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Empty vs Sample */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setStartWithSample(true)}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                startWithSample
                  ? 'bg-[#F2FBF7] border-[#48A983]'
                  : 'bg-white border-black/8'
              }`}
            >
              <div className="text-xs font-semibold text-[#181A1F]">Sample Design</div>
              <div className="text-[11px] text-[#6B7280] mt-0.5">Curated furniture layout</div>
            </button>
            <button
              type="button"
              onClick={() => setStartWithSample(false)}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                !startWithSample
                  ? 'bg-[#F2FBF7] border-[#48A983]'
                  : 'bg-white border-black/8'
              }`}
            >
              <div className="text-xs font-semibold text-[#181A1F]">Empty Room</div>
              <div className="text-[11px] text-[#6B7280] mt-0.5">Blank architectural shell</div>
            </button>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#98D8BE] hover:bg-[#82CCA9] text-[#181A1F] font-semibold text-sm py-3.5 px-6 shadow-sm transition-all cursor-pointer"
          >
            Open in 3D Room Editor
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.form>

        {/* Right Live 3D Room Preview */}
        <motion.div
          layoutId="roomify-preview-stage"
          className="lg:col-span-6 h-[420px] lg:h-[640px] roomify-panel rounded-3xl overflow-hidden relative flex flex-col"
        >
          <div className="p-4 border-b border-black/5 flex items-center justify-between bg-white/80">
            <div>
              <div className="text-xs font-semibold text-[#181A1F]">{title || roomType}</div>
              <div className="text-[11px] text-[#6B7280]">
                {width} × {length} × {height} cm • {style}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#E2F6ED] text-[#358767] text-[11px] font-semibold">
              Live 3D Preview
            </span>
          </div>
          <div className="flex-1 relative">
            <Room3DCanvas room={liveRoom} interactive={true} autoRotate={false} />
          </div>
        </motion.div>
      </main>
    </div>
  );
};

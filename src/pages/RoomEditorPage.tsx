import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Menu,
  Layers,
  Lightbulb,
  Plus,
  Move,
  Type,
  Maximize2,
  Link2,
  MoreVertical,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Trash2,
  Check,
  Download,
  ZoomIn,
  ZoomOut,
  Sofa,
  BedDouble,
  LampCeiling,
  Trees,
  AppWindow,
  Armchair,
  Monitor,
  Square,
  BookOpen,
} from 'lucide-react';
import { RoomifyLogo } from '../components/common/RoomifyLogo';
import { ModalShell, ProductStudioPreview, TransitionButton } from '../components/common/MotionPrimitives';
import { Room3DCanvas, Room3DCanvasHandle } from '../components/three/Room3DCanvas';
import {
  buildDefaultRoomConfig,
  FLOOR_MATERIALS,
  FURNITURE_CATALOG,
  WALL_MATERIALS,
} from '../data/catalog';
import {
  FurnitureElementType,
  FurnitureItem,
  LightingPreset,
  RoomConfig,
  RoomProject,
} from '../types/roomify';

interface RoomEditorPageProps {
  project: RoomProject;
  onSaveProject: (updated: RoomProject, captureSnapshot?: boolean) => Promise<void>;
  onBackToDashboard: () => void;
}

const LIGHTING_PRESETS: LightingPreset[] = ['Daylight', 'Golden Hour', 'Evening Warm', 'Studio'];

function getElementIcon(type: FurnitureElementType) {
  switch (type) {
    case 'window':
      return <AppWindow className="w-6 h-6 text-[#4A5158]" />;
    case 'sofa':
      return <Sofa className="w-6 h-6 text-[#4E5B56]" />;
    case 'bed':
      return <BedDouble className="w-6 h-6 text-[#4E5B56]" />;
    case 'armchair':
      return <Armchair className="w-6 h-6 text-[#4E5B56]" />;
    case 'plant':
      return <Trees className="w-6 h-6 text-[#457653]" />;
    case 'pendant-light':
      return <LampCeiling className="w-6 h-6 text-[#2A3034]" />;
    case 'desk':
      return <Monitor className="w-6 h-6 text-[#8A623B]" />;
    case 'bookshelf':
      return <BookOpen className="w-6 h-6 text-[#8A623B]" />;
    default:
      return <Square className="w-6 h-6 text-[#8A623B]" />;
  }
}

export const RoomEditorPage: React.FC<RoomEditorPageProps> = ({
  project,
  onSaveProject,
  onBackToDashboard,
}) => {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<Room3DCanvasHandle>(null);

  const [localProject, setLocalProject] = useState<RoomProject>(project);
  const [viewMode, setViewMode] = useState<'3D' | '2D'>('3D');
  const [activeTool, setActiveTool] = useState<'move' | 'dimensions' | 'note'>('move');
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [zoomPercent, setZoomPercent] = useState(42);
  const [showWalls, setShowWalls] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  const [lightingOpen, setLightingOpen] = useState(false);
  const [dimensionsOpen, setDimensionsOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const activeRoom =
    localProject.rooms.find((r) => r.id === localProject.activeRoomId) || localProject.rooms[0];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const updateActiveRoom = (updater: (room: RoomConfig) => RoomConfig) => {
    setLocalProject((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === activeRoom.id ? updater(r) : r)),
    }));
  };

  const handleAddFurniture = (type: FurnitureElementType, posX = 0, posZ = 0) => {
    const catalogItem = FURNITURE_CATALOG.find((c) => c.type === type);
    const newItem: FurnitureItem = {
      id: 'el_' + Math.random().toString(36).slice(2, 9),
      type,
      label: catalogItem?.name || type,
      posX,
      posY: 0,
      posZ,
      rotY: 0,
      scale: 1,
      color: catalogItem?.defaultColor,
    };
    updateActiveRoom((r) => ({ ...r, furniture: [...r.furniture, newItem] }));
    setSelectedFurnitureId(newItem.id);
    showToast(`Added ${newItem.label}`);
  };

  const handleMoveFurniture = (id: string, posX: number, posZ: number) => {
    updateActiveRoom((r) => ({
      ...r,
      furniture: r.furniture.map((f) => (f.id === id ? { ...f, posX, posZ } : f)),
    }));
  };

  const handleRotateSelected = () => {
    if (!selectedFurnitureId) return;
    updateActiveRoom((r) => ({
      ...r,
      furniture: r.furniture.map((f) =>
        f.id === selectedFurnitureId ? { ...f, rotY: f.rotY + Math.PI / 4 } : f
      ),
    }));
  };

  const handleDeleteSelected = () => {
    if (!selectedFurnitureId) return;
    updateActiveRoom((r) => ({
      ...r,
      furniture: r.furniture.filter((f) => f.id !== selectedFurnitureId),
    }));
    setSelectedFurnitureId(null);
    showToast('Element removed');
  };

  const handleAddRoom = () => {
    const newRoom = buildDefaultRoomConfig(
      `Room ${localProject.rooms.length + 1}`,
      'Bedroom',
      240,
      260,
      180,
      localProject.style,
      true
    );
    setLocalProject((prev) => ({
      ...prev,
      rooms: [...prev.rooms, newRoom],
      activeRoomId: newRoom.id,
    }));
    setSelectedFurnitureId(null);
    showToast(`Added ${newRoom.name}`);
  };

  const handleSave = async () => {
    setSaving(true);
    const thumb = canvasRef.current?.captureThumbnail() || localProject.thumbnailDataUrl;
    const toSave: RoomProject = {
      ...localProject,
      thumbnailDataUrl: thumb || undefined,
      isSavedDesign: true,
    };
    setLocalProject(toSave);
    await onSaveProject(toSave, true);
    setSaving(false);
    showToast('Project saved to your studio');
  };

  const handleExport = () => {
    const dataUrl = canvasRef.current?.captureThumbnail();
    if (dataUrl) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${localProject.title.toLowerCase().replace(/\s+/g, '-')}-3d.png`;
      a.click();
    }
    const jsonBlob = new Blob([JSON.stringify(localProject, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(jsonBlob);
    const a2 = document.createElement('a');
    a2.href = url;
    a2.download = `${localProject.title.toLowerCase().replace(/\s+/g, '-')}.roomify.json`;
    a2.click();
    URL.revokeObjectURL(url);
    showToast('Exported 3D render & project JSON');
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Studio link copied to clipboard');
    } catch {
      showToast('Ready to share');
    }
  };

  const handleDropOnCanvas = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/roomify-element') as FurnitureElementType;
    if (!type) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 3.2;
    const nz = ((e.clientY - rect.top) / rect.height - 0.5) * 3.2;
    handleAddFurniture(type, Number(nx.toFixed(2)), Number(nz.toFixed(2)));
  };

  const selectedItem = activeRoom.furniture.find((f) => f.id === selectedFurnitureId);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#F6F7F9]">
      {/* Top Header Bar */}
      <header className="h-16 bg-white border-b border-black/5 px-4 sm:px-6 flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-4">
          <RoomifyLogo size="lg" onClick={onBackToDashboard} />
        </div>

        <input
          type="text"
          value={localProject.title}
          onChange={(e) => setLocalProject((p) => ({ ...p, title: e.target.value }))}
          aria-label="Project title"
          className="text-center font-display font-semibold text-sm sm:text-base text-[#181A1F] bg-transparent hover:bg-[#F7F8F9] focus:bg-[#F7F8F9] px-3 py-1.5 rounded-xl focus:outline-none max-w-[180px] sm:max-w-xs truncate"
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-black/10 bg-white hover:bg-[#F7F8F9] text-xs font-medium text-[#181A1F] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 hidden sm:inline" />
            Export
          </button>

          <TransitionButton
            type="button"
            variant="mint"
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-full text-xs"
          >
            {saving ? 'Saving...' : 'Save'}
          </TransitionButton>

          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-label="Copy link"
            className="hidden sm:inline-flex w-9 h-9 rounded-full border border-black/10 bg-white hover:bg-[#F7F8F9] items-center justify-center text-[#181A1F] cursor-pointer"
          >
            <Link2 className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-label="More options"
              className="w-9 h-9 rounded-full border border-black/10 bg-white hover:bg-[#F7F8F9] flex items-center justify-center text-[#181A1F] cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {moreOpen && (
              <div className="absolute right-0 mt-2 w-48 roomify-panel rounded-2xl p-1.5 z-50">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onBackToDashboard();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:bg-[#F7F8F9] cursor-pointer"
                >
                  Back to Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    updateActiveRoom((r) => ({ ...r, furniture: [] }));
                    setSelectedFurnitureId(null);
                    showToast('Cleared room furniture');
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  Clear Room Furniture
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main 3D Architectural Viewport & Floating Panels */}
      <div
        className="relative flex-1 roomify-grid-bg overflow-hidden"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDropOnCanvas}
      >
        {/* 3D / 2D Three.js Canvas */}
        <Room3DCanvas
          ref={canvasRef}
          room={activeRoom}
          viewMode={viewMode}
          interactive={true}
          showWalls={showWalls}
          showGrid={showGrid}
          selectedFurnitureId={selectedFurnitureId}
          onSelectFurniture={setSelectedFurnitureId}
          onMoveFurniture={handleMoveFurniture}
          onZoomChange={setZoomPercent}
        />

        {/* Top-Left Floating Toolbar */}
        <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
          <div className="roomify-panel rounded-2xl px-2 py-1.5 flex items-center gap-1">
            <button
              type="button"
              onClick={onBackToDashboard}
              title="Back to Dashboard"
              className="p-2 rounded-xl hover:bg-[#F7F8F9] text-[#181A1F] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowWalls((v) => !v)}
              title="Toggle Walls"
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                showWalls ? 'bg-[#E2F6ED] text-[#358767]' : 'hover:bg-[#F7F8F9] text-[#6B7280]'
              }`}
            >
              <Layers className="w-4 h-4" />
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setLightingOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  lightingOpen ? 'bg-[#98D8BE] text-[#181A1F]' : 'hover:bg-[#F7F8F9] text-[#181A1F]'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Lighting
              </button>

              <AnimatePresence>
                {lightingOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    className="absolute left-0 mt-2 w-60 roomify-panel rounded-2xl p-4 z-40 space-y-3"
                  >
                    <div className="text-xs font-semibold text-[#181A1F]">Lighting Mood</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {LIGHTING_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            updateActiveRoom((r) => ({ ...r, lightingPreset: preset }))
                          }
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium cursor-pointer ${
                            activeRoom.lightingPreset === preset
                              ? 'bg-[#98D8BE] text-[#181A1F] font-semibold'
                              : 'bg-[#F7F8F9] text-[#4B5563]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-[#6B7280] mb-1">
                        <span>Intensity</span>
                        <span>{Math.round(activeRoom.lightingIntensity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={1.6}
                        step={0.05}
                        value={activeRoom.lightingIntensity}
                        onChange={(e) =>
                          updateActiveRoom((r) => ({
                            ...r,
                            lightingIntensity: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#48A983]"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Top-Center 2D / 3D Switch */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
          <div className="roomify-panel rounded-full p-1 flex items-center gap-1">
            {(['2D', '3D'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === mode
                    ? 'bg-[#98D8BE] text-[#181A1F] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#181A1F]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Left Vertical Tool Rail */}
        <div className="absolute left-4 top-20 z-20 roomify-panel rounded-2xl p-1.5 flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExploreOpen(true)}
            title="Add Furniture Element"
            className="w-10 h-10 rounded-xl hover:bg-[#F7F8F9] flex items-center justify-center text-[#181A1F] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('move')}
            title="Select & Move Furniture"
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              activeTool === 'move' ? 'bg-[#98D8BE] text-[#181A1F]' : 'hover:bg-[#F7F8F9] text-[#4B5563]'
            }`}
          >
            <Move className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTool('note');
              setNoteModalOpen(true);
            }}
            title="Add Architectural Note"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              activeTool === 'note' ? 'bg-[#E2F6ED] text-[#358767]' : 'hover:bg-[#F7F8F9] text-[#4B5563]'
            }`}
          >
            <Type className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            title="Toggle Floor Ring & Grid"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              showGrid ? 'text-[#358767]' : 'text-[#9CA3AF]'
            } hover:bg-[#F7F8F9]`}
          >
            <Layers className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTool('dimensions');
              setDimensionsOpen((v) => !v);
            }}
            title="Room Dimensions"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              dimensionsOpen ? 'bg-[#98D8BE] text-[#181A1F]' : 'hover:bg-[#F7F8F9] text-[#4B5563]'
            }`}
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Dimensions Popover */}
        <AnimatePresence>
          {dimensionsOpen && (
            <motion.div
              initial={{ opacity: 0, x: -8, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -8, scale: 0.96 }}
              className="absolute left-20 top-44 z-30 w-64 roomify-panel rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#181A1F]">Room Dimensions (cm)</span>
                <button
                  type="button"
                  onClick={() => setDimensionsOpen(false)}
                  className="text-xs text-[#6B7280] hover:text-[#181A1F] cursor-pointer"
                >
                  Done
                </button>
              </div>
              {(['width', 'length', 'height'] as const).map((dim) => (
                <div key={dim} className="flex items-center justify-between gap-3">
                  <span className="text-xs capitalize text-[#6B7280]">{dim}</span>
                  <input
                    type="number"
                    min={140}
                    max={600}
                    value={activeRoom[dim]}
                    onChange={(e) =>
                      updateActiveRoom((r) => ({
                        ...r,
                        [dim]: Math.max(140, Math.min(600, Number(e.target.value) || 200)),
                      }))
                    }
                    className="w-24 rounded-xl border border-black/10 bg-[#F7F8F9] px-2.5 py-1.5 text-xs font-semibold text-right text-[#181A1F]"
                  />
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Selected Furniture Floating Action Bar */}
        <AnimatePresence>
          {selectedItem && (
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 roomify-panel rounded-full px-4 py-2 flex items-center gap-3"
            >
              <span className="text-xs font-semibold text-[#181A1F]">{selectedItem.label}</span>
              <div className="h-4 w-px bg-black/10" />
              <button
                type="button"
                onClick={handleRotateSelected}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#181A1F] hover:text-[#358767] cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Rotate 45°
              </button>
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom-Left Zoom & Camera D-Pad */}
        <div className="absolute bottom-4 left-4 z-20 roomify-panel rounded-2xl p-2.5 hidden sm:flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => canvasRef.current?.panBy(0, -0.5)}
            aria-label="Pan up"
            className="w-6 h-6 rounded-lg bg-[#E2F6ED]/70 hover:bg-[#98D8BE] flex items-center justify-center text-[#181A1F] cursor-pointer"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => canvasRef.current?.panBy(-0.5, 0)}
              aria-label="Pan left"
              className="w-6 h-6 rounded-lg bg-[#E2F6ED]/70 hover:bg-[#98D8BE] flex items-center justify-center text-[#181A1F] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => canvasRef.current?.resetCamera()}
              title="Reset camera view"
              className="w-11 h-11 rounded-full border border-black/15 bg-white hover:bg-[#F7F8F9] flex items-center justify-center text-[11px] font-semibold text-[#181A1F] cursor-pointer"
            >
              {zoomPercent}%
            </button>
            <button
              type="button"
              onClick={() => canvasRef.current?.panBy(0.5, 0)}
              aria-label="Pan right"
              className="w-6 h-6 rounded-lg bg-[#E2F6ED]/70 hover:bg-[#98D8BE] flex items-center justify-center text-[#181A1F] cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => canvasRef.current?.zoomBy(-1.1)}
              aria-label="Zoom in"
              className="p-1 text-[#6B7280] hover:text-[#181A1F] cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => canvasRef.current?.panBy(0, 0.5)}
              aria-label="Pan down"
              className="w-6 h-6 rounded-lg bg-[#E2F6ED]/70 hover:bg-[#98D8BE] flex items-center justify-center text-[#181A1F] cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => canvasRef.current?.zoomBy(1.1)}
              aria-label="Zoom out"
              className="p-1 text-[#6B7280] hover:text-[#181A1F] cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Floating Panels (Rooms, Materials, Elements) */}
        <aside className="absolute top-4 right-4 bottom-4 z-20 w-72 hidden md:flex flex-col gap-3 overflow-y-auto pr-0.5">
          {/* Rooms Panel */}
          <div className="roomify-panel rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[#181A1F]">Rooms</h3>
              <button
                type="button"
                onClick={handleAddRoom}
                title="Add new room"
                className="p-1 rounded-lg hover:bg-[#F7F8F9] text-[#181A1F] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-36 overflow-y-auto">
              {localProject.rooms.map((rm) => {
                const active = rm.id === activeRoom.id;
                return (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => {
                      setLocalProject((p) => ({ ...p, activeRoomId: rm.id }));
                      setSelectedFurnitureId(null);
                    }}
                    className={`w-full flex items-center gap-3 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#F2FBF7] border-[#98D8BE]'
                        : 'bg-white border-black/5 hover:border-black/15'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#EAE8E3] flex items-center justify-center text-[#4E5B56] shrink-0">
                      <Sofa className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#181A1F] truncate">{rm.name}</div>
                      <div className="text-[10px] text-[#6B7280]">
                        {rm.width} x {rm.length} x {rm.height} m. sq
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wall & Floor Material Panel */}
          <div className="roomify-panel rounded-2xl p-4 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-[#181A1F]">Wall Material</h3>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {WALL_MATERIALS.map((mat) => {
                  const active = activeRoom.wallMaterial === mat.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      title={mat.name}
                      onClick={() =>
                        updateActiveRoom((r) => ({ ...r, wallMaterial: mat.id }))
                      }
                      className={`h-8 rounded-lg border transition-transform cursor-pointer ${
                        active
                          ? 'ring-2 ring-[#48A983] ring-offset-1 scale-105 border-transparent'
                          : 'border-black/10 hover:scale-105'
                      }`}
                      style={{ backgroundColor: mat.color }}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-[#181A1F]">Floor Material</h3>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {FLOOR_MATERIALS.map((mat) => {
                  const active = activeRoom.floorMaterial === mat.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      title={mat.name}
                      onClick={() =>
                        updateActiveRoom((r) => ({ ...r, floorMaterial: mat.id }))
                      }
                      className={`h-8 rounded-lg border transition-transform cursor-pointer ${
                        active
                          ? 'ring-2 ring-[#48A983] ring-offset-1 scale-105 border-transparent'
                          : 'border-black/10 hover:scale-105'
                      }`}
                      style={{ backgroundColor: mat.color }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Elements (Furniture Library) Panel */}
          <div className="roomify-panel rounded-2xl p-4 flex-1 flex flex-col justify-between min-h-[210px]">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-[#181A1F]">Elements</h3>
                <span className="text-[10px] text-[#6B7280]">Click or drag</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {FURNITURE_CATALOG.slice(0, 6).map((item) => (
                  <motion.button
                    key={item.type}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      const de = e as unknown as React.DragEvent<HTMLButtonElement>;
                      de.dataTransfer?.setData('application/roomify-element', item.type);
                    }}
                    whileHover={prefersReduced ? undefined : { y: -2, scale: 1.03 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                    onClick={() => handleAddFurniture(item.type)}
                    className="flex flex-col items-center justify-center p-2 rounded-xl border border-black/8 bg-white hover:border-[#98D8BE] hover:bg-[#F2FBF7]/60 transition-colors cursor-pointer"
                  >
                    <ProductStudioPreview type={item.type} className="w-12 h-9" />
                    <span className="text-[10px] font-medium text-[#4B5563] mt-1 truncate w-full text-center">
                      {item.name.split(' ').slice(-1)[0]}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setExploreOpen(true)}
              className="mt-3 w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#98D8BE] hover:bg-[#82CCA9] text-xs font-semibold text-[#181A1F] transition-colors cursor-pointer"
            >
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>

        {/* Room Notes Badges */}
        {activeRoom.notes.length > 0 && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 flex flex-wrap gap-2">
            {activeRoom.notes.map((n) => (
              <span
                key={n.id}
                className="px-3 py-1 rounded-full roomify-panel text-xs font-medium text-[#181A1F]"
              >
                {n.text}
              </span>
            ))}
          </div>
        )}

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#181A1F] text-white text-xs font-medium shadow-lg"
            >
              <Check className="w-3.5 h-3.5 text-[#98D8BE]" />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Full Furniture Catalog Modal */}
      <ModalShell open={exploreOpen} onClose={() => setExploreOpen(false)} maxWidthClass="max-w-2xl">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-display font-bold text-[#181A1F]">Furniture & Architectural Library</h2>
              <p className="text-xs text-[#6B7280]">Click any element to place it into {activeRoom.name}.</p>
            </div>
            <button
              type="button"
              onClick={() => setExploreOpen(false)}
              className="text-xs font-medium text-[#6B7280] hover:text-[#181A1F] cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto pr-1">
            {FURNITURE_CATALOG.map((item) => (
              <motion.button
                key={item.type}
                type="button"
                whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                onClick={() => {
                  handleAddFurniture(item.type);
                  setExploreOpen(false);
                }}
                className="flex flex-col items-start p-3.5 rounded-2xl border border-black/8 hover:border-[#48A983] hover:bg-[#F2FBF7]/60 text-left transition-all cursor-pointer"
              >
                <div className="w-16 h-12 rounded-xl bg-[#F7F8F9] flex items-center justify-center mb-2">
                  <ProductStudioPreview type={item.type} className="w-14 h-10" />
                </div>
                <div className="text-xs font-semibold text-[#181A1F]">{item.name}</div>
                <div className="text-[10px] text-[#358767] font-medium">{item.material}</div>
                <div className="text-[10px] text-[#6B7280]">{item.dimensionsLabel}</div>
              </motion.button>
            ))}
          </div>
        </div>
      </ModalShell>

      {/* Add Note Modal */}
      <ModalShell open={noteModalOpen} onClose={() => setNoteModalOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!noteDraft.trim()) return;
            updateActiveRoom((r) => ({
              ...r,
              notes: [
                ...r.notes,
                { id: 'note_' + Date.now(), text: noteDraft.trim(), posX: 0, posZ: 0 },
              ],
            }));
            setNoteDraft('');
            setNoteModalOpen(false);
            showToast('Note added');
          }}
          className="p-6 space-y-4"
        >
          <h2 className="text-base font-display font-bold text-[#181A1F]">Add Room Note</h2>
          <input
            type="text"
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="e.g. Install warm dimmable LEDs"
            className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-3.5 py-2.5 text-sm"
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setNoteModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs text-[#6B7280] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#98D8BE] text-xs font-semibold text-[#181A1F] cursor-pointer"
            >
              Add Note
            </button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
};

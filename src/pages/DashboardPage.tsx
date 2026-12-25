import React, { useEffect, useMemo, useState } from 'react';
import Lenis from 'lenis';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Home,
  LayoutGrid,
  Palette,
  Heart,
  Box,
  Trash2,
  Bell,
  Folder,
  Plus,
  Search,
  Sparkles,
  Upload,
  PlayCircle,
  Bookmark,
  LogOut,
  Settings,
  Check,
  RotateCcw,
  Sofa,
  BedDouble,
  Armchair,
  Trees,
  LampCeiling,
  AppWindow,
  Monitor,
  BookOpen,
  Square,
} from 'lucide-react';
import { ModalShell, ProductStudioPreview, ProjectThumbnail, TransitionButton } from '../components/common/MotionPrimitives';
import { RoomifyLogo } from '../components/common/RoomifyLogo';
import { AIRefinerCard } from '../components/dashboard/AIRefinerCard';
import {
  buildDefaultRoomConfig,
  COLOR_THEMES,
  DESIGN_STYLES,
  FURNITURE_CATALOG,
  ROOM_TEMPLATES,
  RoomTemplate,
} from '../data/catalog';
import {
  ColorTheme,
  DesignStyle,
  FurnitureElementType,
  RoomProject,
  RoomType,
  SavedDesign,
  UserProfile,
} from '../types/roomify';

type SidebarTab = 'home' | 'projects' | 'templates' | 'favorites' | 'assets' | 'trash' | 'notifications';

interface DashboardPageProps {
  user: UserProfile;
  projects: RoomProject[];
  savedDesigns: SavedDesign[];
  onOpenProject: (project: RoomProject) => void;
  onCreateNewRoom: () => void;
  onUseTemplate: (project: RoomProject) => void;
  onUpdateProfile: (updates: Partial<Pick<UserProfile, 'fullName' | 'preferredStyle' | 'colorTheme'>>) => Promise<void>;
  onSignOut: () => void;
}

function getFurnitureIcon(type: FurnitureElementType) {
  switch (type) {
    case 'window': return <AppWindow className="w-8 h-8 text-[#4A5158]" />;
    case 'sofa': return <Sofa className="w-8 h-8 text-[#4E5B56]" />;
    case 'bed': return <BedDouble className="w-8 h-8 text-[#4E5B56]" />;
    case 'armchair': return <Armchair className="w-8 h-8 text-[#8C6542]" />;
    case 'plant': return <Trees className="w-8 h-8 text-[#457653]" />;
    case 'pendant-light': return <LampCeiling className="w-8 h-8 text-[#2A3034]" />;
    case 'desk': return <Monitor className="w-8 h-8 text-[#8A623B]" />;
    case 'bookshelf': return <BookOpen className="w-8 h-8 text-[#8A623B]" />;
    default: return <Square className="w-8 h-8 text-[#8A623B]" />;
  }
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  user,
  projects,
  savedDesigns,
  onOpenProject,
  onCreateNewRoom,
  onUseTemplate,
  onUpdateProfile,
  onSignOut,
}) => {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<SidebarTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [spaces, setSpaces] = useState<string[]>(['Villa Studio', 'City Loft', 'Coastal Suite']);
  const [activeSpace, setActiveSpace] = useState<string | null>(null);
  const [trashedIds, setTrashedIds] = useState<string[]>([]);
  const [favoriteTypes, setFavoriteTypes] = useState<FurnitureElementType[]>(['armchair', 'sofa', 'plant', 'coffee-table']);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Modals
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [tutorialModalOpen, setTutorialModalOpen] = useState(false);
  const [newSpaceModalOpen, setNewSpaceModalOpen] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');

  // AI Room Generator state
  const [aiPrompt, setAiPrompt] = useState('Sunlit Modern Mint living room with herringbone oak and indoor olive trees');
  const [aiRoomType, setAiRoomType] = useState<RoomType>('Living Room');

  // Floor Plan Upload state
  const [planName, setPlanName] = useState('Uploaded Apartment Plan');
  const [planFileName, setPlanFileName] = useState<string | null>(null);

  // Settings form state
  const [editName, setEditName] = useState(user.fullName);
  const [editStyle, setEditStyle] = useState<DesignStyle>(user.preferredStyle);
  const [editTheme, setEditTheme] = useState<ColorTheme>(user.colorTheme);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const lenis = new Lenis({ duration: 1.0, smoothWheel: true });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReduced]);

  const firstName = user.fullName.split(' ')[0] || user.fullName;

  const activeProjects = useMemo(() => {
    return projects
      .filter((p) => !trashedIds.includes(p.id))
      .filter((p) =>
        searchQuery.trim()
          ? p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.roomType.toLowerCase().includes(searchQuery.toLowerCase())
          : true
      )
      .sort((a, b) => new Date(b.lastEditedAt).getTime() - new Date(a.lastEditedAt).getTime());
  }, [projects, trashedIds, searchQuery]);

  const trashedProjects = useMemo(
    () => projects.filter((p) => trashedIds.includes(p.id)),
    [projects, trashedIds]
  );

  const filteredCatalog = useMemo(() => {
    return FURNITURE_CATALOG.filter((item) =>
      categoryFilter === 'All' ? true : item.category === categoryFilter
    );
  }, [categoryFilter]);

  const toggleFavorite = (type: FurnitureElementType) => {
    setFavoriteTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleTemplateClick = (tpl: RoomTemplate) => {
    const now = new Date().toISOString();
    const room = buildDefaultRoomConfig(
      tpl.title,
      tpl.roomType,
      tpl.dimensions.width,
      tpl.dimensions.length,
      tpl.dimensions.height,
      tpl.style,
      true
    );
    onUseTemplate({
      id: 'proj_' + Math.random().toString(36).slice(2, 10),
      userId: user.id,
      title: tpl.title,
      roomType: tpl.roomType,
      style: tpl.style,
      colorTheme: tpl.colorTheme,
      isSavedDesign: false,
      rooms: [room],
      activeRoomId: room.id,
      lastEditedAt: now,
      createdAt: now,
    });
  };

  const handleGenerateWithAI = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const style: DesignStyle = aiPrompt.toLowerCase().includes('japandi')
      ? 'Japandi'
      : aiPrompt.toLowerCase().includes('scandi') || aiPrompt.toLowerCase().includes('nordic')
      ? 'Scandinavian'
      : 'Modern Mint';
    const room = buildDefaultRoomConfig(
      `AI ${aiRoomType}`,
      aiRoomType,
      250,
      260,
      190,
      style,
      true
    );
    setAiModalOpen(false);
    onUseTemplate({
      id: 'proj_ai_' + Math.random().toString(36).slice(2, 9),
      userId: user.id,
      title: aiPrompt.slice(0, 28).trim() || `AI ${aiRoomType}`,
      roomType: aiRoomType,
      style,
      colorTheme: 'Mint Sanctuary',
      isSavedDesign: false,
      rooms: [room],
      activeRoomId: room.id,
      lastEditedAt: now,
      createdAt: now,
    });
  };

  const handleFloorPlanLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const room = buildDefaultRoomConfig(planName || 'Floor Plan Room', 'Living Room', 280, 260, 185, 'Modern Mint', true);
    setUploadModalOpen(false);
    onUseTemplate({
      id: 'proj_fp_' + Math.random().toString(36).slice(2, 9),
      userId: user.id,
      title: planName.trim() || 'Uploaded Floor Plan',
      roomType: 'Living Room',
      style: 'Modern Mint',
      colorTheme: 'Mint Sanctuary',
      isSavedDesign: false,
      rooms: [room],
      activeRoomId: room.id,
      lastEditedAt: now,
      createdAt: now,
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    await onUpdateProfile({
      fullName: editName.trim() || user.fullName,
      preferredStyle: editStyle,
      colorTheme: editTheme,
    });
    setSavingProfile(false);
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      setSettingsOpen(false);
    }, 600);
  };

  const navItems: { id: SidebarTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'projects', label: 'My Projects', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'templates', label: 'Templates', icon: <Palette className="w-4 h-4" /> },
    { id: 'favorites', label: 'Favorites', icon: <Heart className="w-4 h-4" /> },
    { id: 'assets', label: 'Assets', icon: <Box className="w-4 h-4" /> },
    { id: 'trash', label: 'Trash', icon: <Trash2 className="w-4 h-4" />, badge: trashedIds.length || undefined },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, badge: 2 },
  ];

  const quickStartCards = [
    {
      title: 'Build with AI',
      desc: 'Create personalized interior designs with AI',
      icon: <Sparkles className="w-4 h-4 text-[#358767]" />,
      bg: 'bg-[#E2F6ED]',
      onClick: () => setAiModalOpen(true),
    },
    {
      title: 'Upload Floor Plan',
      desc: 'Upload your room or house layout',
      icon: <Upload className="w-4 h-4 text-[#A16207]" />,
      bg: 'bg-[#FEF3C7]',
      onClick: () => setUploadModalOpen(true),
    },
    {
      title: 'Browse Templates',
      desc: 'Explore design templates and styles',
      icon: <LayoutGrid className="w-4 h-4 text-[#7E22CE]" />,
      bg: 'bg-[#F3E8FF]',
      onClick: () => setActiveTab('templates'),
    },
    {
      title: 'Saved Objects',
      desc: 'Access your saved furniture and decor',
      icon: <Bookmark className="w-4 h-4 text-[#1D4ED8]" />,
      bg: 'bg-[#DBEAFE]',
      onClick: () => setActiveTab('favorites'),
    },
    {
      title: 'Tutorials',
      desc: 'Learn how to use the app effectively',
      icon: <PlayCircle className="w-4 h-4 text-[#BE123C]" />,
      bg: 'bg-[#FFE4E6]',
      onClick: () => setTutorialModalOpen(true),
    },
  ];

  return (
    <div className="min-h-screen w-full flex bg-[#F4FAF6] text-[#181A1F]">
      {/* Dark Forest Left Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-[#111C16] text-white flex-col justify-between p-5 sticky top-0 h-screen">
        <div className="space-y-6 overflow-y-auto pr-1">
          <div className="px-2 pt-1">
            <RoomifyLogo size="lg" variant="light" />
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setActiveSpace(null);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-white/12 text-white border-l-2 border-[#98D8BE]'
                      : 'text-white/65 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#98D8BE] text-[#111C16] text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* SPACES Section */}
          <div className="pt-2 border-t border-white/10">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/45">
                Spaces
              </span>
              <button
                type="button"
                onClick={() => setNewSpaceModalOpen(true)}
                className="text-[11px] font-medium text-[#98D8BE] hover:underline cursor-pointer"
              >
                + New
              </button>
            </div>
            <div className="space-y-1">
              {spaces.map((sp) => {
                const selected = activeSpace === sp;
                return (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => {
                      setActiveSpace(selected ? null : sp);
                      setActiveTab('projects');
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                      selected ? 'bg-white/10 text-[#98D8BE]' : 'text-white/65 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Folder className="w-3.5 h-3.5" />
                    <span className="truncate">{sp}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom User Profile & Logout */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => {
              setEditName(user.fullName);
              setEditStyle(user.preferredStyle);
              setEditTheme(user.colorTheme);
              setSettingsOpen(true);
            }}
            className="w-full flex items-center justify-between px-2 py-2 rounded-xl hover:bg-white/8 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-full bg-[#98D8BE] text-[#111C16] font-bold text-xs flex items-center justify-center shrink-0">
                {firstName.charAt(0).toUpperCase()}
              </span>
              <span className="text-xs font-medium text-white truncate">{user.fullName}</span>
            </div>
            <Settings className="w-3.5 h-3.5 text-white/60 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-white/65 hover:text-white hover:bg-white/8 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10 space-y-8">
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#181A1F]">
                Hello, {firstName}!
              </h1>
              <p className="text-xs text-[#6B7280] mt-0.5">
                {activeSpace ? `Viewing space: ${activeSpace}` : 'Roomify Studio • Design & 3D Workspace'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="w-full rounded-xl border border-black/8 bg-white pl-10 pr-4 py-2.5 text-xs text-[#181A1F] placeholder:text-[#9CA3AF] focus:border-[#48A983] focus:outline-none"
              />
            </div>

            <TransitionButton
              type="button"
              variant="dark"
              onClick={onCreateNewRoom}
              className="rounded-xl text-xs px-4 py-2.5 shadow-xs shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              New project
            </TransitionButton>
          </div>
        </header>

        {/* Mobile Nav Pills */}
        <div className="flex lg:hidden gap-2 overflow-x-auto pb-1">
          {navItems.slice(0, 5).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 cursor-pointer ${
                activeTab === item.id ? 'bg-[#111C16] text-white' : 'bg-white text-[#4B5563]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* HOME VIEW */}
        {activeTab === 'home' && (
          <>
            {/* Quick Start 5 Cards */}
            <section>
              <div className="mb-3">
                <h2 className="text-base font-display font-bold text-[#181A1F]">Quick start</h2>
                <p className="text-xs text-[#6B7280]">Essential tools to kickstart your creativity</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {quickStartCards.map((card) => (
                  <motion.button
                    key={card.title}
                    type="button"
                    whileHover={prefersReduced ? undefined : { y: -3 }}
                    onClick={card.onClick}
                    className="bg-white rounded-2xl p-4 border border-black/5 shadow-xs hover:border-[#98D8BE] text-left transition-all cursor-pointer"
                  >
                    <div className={`w-9 h-9 rounded-full ${card.bg} flex items-center justify-center mb-3`}>
                      {card.icon}
                    </div>
                    <div className="text-xs font-bold text-[#181A1F]">{card.title}</div>
                    <div className="text-[11px] text-[#6B7280] mt-1 leading-relaxed">{card.desc}</div>
                  </motion.button>
                ))}
              </div>
            </section>

            {/* Your Recent Projects */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-base font-display font-bold text-[#181A1F]">
                    Your recent projects
                  </h2>
                  <p className="text-xs text-[#6B7280]">Projects you&apos;ve been working on</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('projects')}
                  className="text-xs font-semibold text-[#358767] hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {activeProjects.slice(0, 4).map((project) => (
                  <motion.div
                    key={project.id}
                    whileHover={prefersReduced ? undefined : { y: -3 }}
                    onClick={() => onOpenProject(project)}
                    className="group bg-white rounded-2xl overflow-hidden border border-black/5 shadow-xs hover:border-[#48A983] transition-all cursor-pointer relative"
                  >
                    <ProjectThumbnail project={project} className="w-full h-36" />
                    <button
                      type="button"
                      title="Move to trash"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTrashedIds((prev) => [...prev, project.id]);
                      }}
                      className="opacity-0 group-hover:opacity-100 absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 text-[#6B7280] hover:text-red-600 flex items-center justify-center shadow-xs transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="p-3.5">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        {project.roomType}
                      </div>
                      <div className="text-xs font-bold text-[#181A1F] mt-0.5 truncate">
                        {project.title}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Bottom 2-Column Section: AI Room Refiner + Items You Love */}
            <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-6">
                <AIRefinerCard onTryNow={() => setAiModalOpen(true)} />
              </div>

              <div className="xl:col-span-6 bg-white rounded-3xl p-5 border border-black/5 shadow-xs flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-display font-bold text-sm sm:text-base text-[#181A1F]">
                      Items you love for your projects
                    </h3>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      Keep your favorite pieces close at hand
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('assets')}
                    className="text-xs font-semibold text-[#181A1F] hover:text-[#358767] shrink-0 cursor-pointer"
                  >
                    View more
                  </button>
                </div>

                {/* Filter bar */}
                <div className="flex items-center gap-2 mb-3">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded-xl border border-black/10 bg-[#F7F8F9] px-3 py-1.5 text-xs font-medium text-[#181A1F]"
                  >
                    <option value="All">All Items</option>
                    <option value="Seating">Seating</option>
                    <option value="Tables">Tables</option>
                    <option value="Decor">Decor</option>
                    <option value="Architectural">Architectural</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {filteredCatalog.slice(0, 4).map((item) => {
                    const isFav = favoriteTypes.includes(item.type);
                    return (
                      <motion.div
                        key={item.type}
                        whileHover={prefersReduced ? undefined : { y: -3, scale: 1.02 }}
                        className="relative rounded-2xl bg-[#F7F8F9] border border-black/5 p-3 flex flex-col items-center justify-center min-h-[126px] hover:border-[#98D8BE] hover:bg-white transition-all shadow-2xs"
                      >
                        <button
                          type="button"
                          onClick={() => toggleFavorite(item.type)}
                          aria-label={`Favorite ${item.name}`}
                          className="absolute top-2 right-2 p-1 rounded-full hover:bg-[#F7F8F9] cursor-pointer"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isFav ? 'fill-[#181A1F] text-[#181A1F]' : 'text-[#9CA3AF]'
                            }`}
                          />
                        </button>
                        <ProductStudioPreview type={item.type} className="w-16 h-12" />
                        <span className="text-[11px] font-semibold text-[#181A1F] mt-1.5 text-center line-clamp-1">
                          {item.name}
                        </span>
                        <span className="text-[9px] text-[#6B7280] text-center line-clamp-1">
                          {item.material}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}

        {/* MY PROJECTS TAB */}
        {activeTab === 'projects' && (
          <section className="space-y-4">
            <h2 className="text-lg font-display font-bold text-[#181A1F]">
              {activeSpace ? `${activeSpace} Projects` : 'All Projects'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeProjects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => onOpenProject(project)}
                  className="bg-white rounded-3xl overflow-hidden border border-black/5 shadow-xs hover:border-[#48A983] transition-all cursor-pointer"
                >
                  <ProjectThumbnail project={project} className="w-full h-44" />
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-bold text-sm text-[#181A1F]">{project.title}</h3>
                      <p className="text-xs text-[#6B7280]">{project.roomType} • {project.style}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#358767]">Open →</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TEMPLATES TAB */}
        {activeTab === 'templates' && (
          <section className="space-y-4">
            <h2 className="text-lg font-display font-bold text-[#181A1F]">Room Templates</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ROOM_TEMPLATES.map((tpl) => (
                <div key={tpl.id} className="bg-white rounded-3xl p-5 border border-black/5 shadow-xs flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#E2F6ED] text-[#358767]">
                      {tpl.roomType}
                    </span>
                    <h3 className="font-display font-bold text-base text-[#181A1F] mt-3">{tpl.title}</h3>
                    <p className="text-xs text-[#6B7280] mt-1">{tpl.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTemplateClick(tpl)}
                    className="mt-4 w-full py-2.5 rounded-xl bg-[#98D8BE] hover:bg-[#82CCA9] text-xs font-semibold text-[#181A1F] cursor-pointer"
                  >
                    Use Template
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FAVORITES & SAVED OBJECTS TAB */}
        {activeTab === 'favorites' && (
          <section className="space-y-6">
            <div>
              <h2 className="text-lg font-display font-bold text-[#181A1F] mb-3">Saved Furniture Pieces</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {FURNITURE_CATALOG.filter((f) => favoriteTypes.includes(f.type)).map((item) => (
                  <div key={item.type} className="bg-white rounded-2xl p-4 border border-black/5 flex flex-col items-center">
                    <ProductStudioPreview type={item.type} className="w-16 h-12" />
                    <div className="text-xs font-semibold mt-2 text-center">{item.name}</div>
                    <div className="text-[10px] text-[#358767] font-medium">{item.material}</div>
                    <div className="text-[10px] text-[#6B7280]">{item.dimensionsLabel}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-lg font-display font-bold text-[#181A1F] mb-3">Saved Design Snapshots</h2>
              {savedDesigns.length === 0 ? (
                <p className="text-xs text-[#6B7280]">Save inside the 3D Editor to store design snapshots here.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {savedDesigns.map((sd) => {
                    const parent = projects.find((p) => p.id === sd.projectId);
                    return (
                      <button
                        key={sd.id}
                        type="button"
                        onClick={() => parent && onOpenProject(parent)}
                        className="bg-white rounded-2xl p-3 border border-black/5 text-left cursor-pointer"
                      >
                        <div className="text-xs font-semibold">{sd.name}</div>
                        <div className="text-[11px] text-[#6B7280]">{sd.style}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ASSETS TAB */}
        {activeTab === 'assets' && (
          <section className="space-y-4">
            <h2 className="text-lg font-display font-bold text-[#181A1F]">3D Furniture & Architectural Assets</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {FURNITURE_CATALOG.map((item) => {
                const isFav = favoriteTypes.includes(item.type);
                return (
                  <div key={item.type} className="bg-white rounded-2xl p-4 border border-black/5 relative flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.type)}
                      className="absolute top-3 right-3 cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-[#181A1F] text-[#181A1F]' : 'text-[#9CA3AF]'}`} />
                    </button>
                    <ProductStudioPreview type={item.type} className="w-16 h-12" />
                    <div className="text-xs font-semibold mt-2 text-center">{item.name}</div>
                    <div className="text-[10px] text-[#358767] font-medium text-center">{item.material}</div>
                    <div className="text-[10px] text-[#6B7280]">{item.dimensionsLabel}</div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TRASH TAB */}
        {activeTab === 'trash' && (
          <section className="space-y-4">
            <h2 className="text-lg font-display font-bold text-[#181A1F]">Trash</h2>
            {trashedProjects.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-xs text-[#6B7280] border border-black/5">
                Trash is empty.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {trashedProjects.map((p) => (
                  <div key={p.id} className="bg-white rounded-2xl p-4 border border-black/5 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold">{p.title}</div>
                      <div className="text-[11px] text-[#6B7280]">{p.roomType}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTrashedIds((prev) => prev.filter((id) => id !== p.id))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E2F6ED] text-[#358767] text-xs font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === 'notifications' && (
          <section className="space-y-3 max-w-2xl">
            <h2 className="text-lg font-display font-bold text-[#181A1F]">Notifications</h2>
            <div className="bg-white rounded-2xl p-4 border border-black/5 text-xs">
              <span className="font-semibold text-[#358767]">New!</span> AI Room Refiner (Beta) is now available on your dashboard.
            </div>
            <div className="bg-white rounded-2xl p-4 border border-black/5 text-xs">
              Your Roomify Studio workspace is synced and ready for 2D/3D editing.
            </div>
          </section>
        )}
      </div>

      {/* Build with AI Modal */}
      <ModalShell open={aiModalOpen} onClose={() => setAiModalOpen(false)}>
        <form onSubmit={handleGenerateWithAI} className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#358767]">
            <Sparkles className="w-4 h-4" />
            AI Room Generator
          </div>
          <h2 className="text-lg font-display font-bold text-[#181A1F]">Build a room with AI</h2>
          <textarea
            rows={3}
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Describe your ideal interior..."
            className="w-full rounded-2xl border border-black/10 bg-[#F7F8F9] p-3.5 text-sm focus:bg-white focus:border-[#48A983] focus:outline-none"
          />
          <div>
            <label className="block text-xs font-semibold mb-1.5">Room Type</label>
            <select
              value={aiRoomType}
              onChange={(e) => setAiRoomType(e.target.value as RoomType)}
              className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-3 py-2 text-sm"
            >
              <option value="Living Room">Living Room</option>
              <option value="Bedroom">Bedroom</option>
              <option value="Office">Office</option>
              <option value="Kitchen">Kitchen</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAiModalOpen(false)} className="px-4 py-2 rounded-xl text-xs text-[#6B7280] cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#181A1F] text-white text-xs font-semibold cursor-pointer">
              Generate 3D Room
            </button>
          </div>
        </form>
      </ModalShell>

      {/* Upload Floor Plan Modal */}
      <ModalShell open={uploadModalOpen} onClose={() => setUploadModalOpen(false)}>
        <form onSubmit={handleFloorPlanLaunch} className="p-6 space-y-4">
          <h2 className="text-lg font-display font-bold text-[#181A1F]">Upload Floor Plan</h2>
          <input
            type="text"
            value={planName}
            onChange={(e) => setPlanName(e.target.value)}
            placeholder="Project Name"
            className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-3.5 py-2.5 text-sm"
          />
          <label className="block border-2 border-dashed border-black/15 rounded-2xl p-6 text-center cursor-pointer hover:border-[#48A983] transition-colors">
            <Upload className="w-6 h-6 mx-auto text-[#48A983] mb-2" />
            <span className="text-xs font-medium text-[#181A1F]">
              {planFileName || 'Click to select floor plan (.png, .jpg, .svg)'}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setPlanFileName(e.target.files?.[0]?.name || null)}
            />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setUploadModalOpen(false)} className="px-4 py-2 rounded-xl text-xs text-[#6B7280] cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#98D8BE] text-[#181A1F] text-xs font-semibold cursor-pointer">
              Create Room from Plan
            </button>
          </div>
        </form>
      </ModalShell>

      {/* Tutorials Modal */}
      <ModalShell open={tutorialModalOpen} onClose={() => setTutorialModalOpen(false)}>
        <div className="p-6 space-y-3">
          <h2 className="text-lg font-display font-bold text-[#181A1F]">Roomify Studio Quick Guide</h2>
          <ul className="space-y-2 text-xs text-[#4B5563] leading-relaxed">
            <li><strong>1. Orbit & Zoom:</strong> Drag anywhere in the 3D viewport to orbit; use the bottom-left D-pad to pan or reset.</li>
            <li><strong>2. 2D / 3D Switch:</strong> Toggle top-center between orthographic 2D floorplan and isometric 3D.</li>
            <li><strong>3. Drag Furniture:</strong> Click or drag elements from the right panel, then drag them across the floor.</li>
            <li><strong>4. Save & Export:</strong> Click Save to capture a thumbnail snapshot, or Export for PNG + JSON.</li>
          </ul>
          <div className="flex justify-end pt-2">
            <button type="button" onClick={() => setTutorialModalOpen(false)} className="px-5 py-2 rounded-xl bg-[#181A1F] text-white text-xs font-semibold cursor-pointer">
              Got it
            </button>
          </div>
        </div>
      </ModalShell>

      {/* New Space Modal */}
      <ModalShell open={newSpaceModalOpen} onClose={() => setNewSpaceModalOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newSpaceName.trim()) return;
            setSpaces((prev) => [...prev, newSpaceName.trim()]);
            setNewSpaceName('');
            setNewSpaceModalOpen(false);
          }}
          className="p-6 space-y-4"
        >
          <h2 className="text-base font-display font-bold text-[#181A1F]">Create New Space</h2>
          <input
            type="text"
            value={newSpaceName}
            onChange={(e) => setNewSpaceName(e.target.value)}
            placeholder="e.g. Brooklyn Penthouse"
            className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-3.5 py-2.5 text-sm"
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setNewSpaceModalOpen(false)} className="px-4 py-2 text-xs text-[#6B7280] cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#98D8BE] text-xs font-semibold text-[#181A1F] cursor-pointer">
              Add Space
            </button>
          </div>
        </form>
      </ModalShell>

      {/* User Profile & Settings Modal */}
      <ModalShell open={settingsOpen} onClose={() => setSettingsOpen(false)}>
        <div className="p-6">
          <h2 className="text-lg font-display font-bold text-[#181A1F] mb-4">Profile & Studio Settings</h2>
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#181A1F] mb-1">Full Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-3.5 py-2.5 text-sm text-[#181A1F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181A1F] mb-1">Preferred Style</label>
              <select
                value={editStyle}
                onChange={(e) => setEditStyle(e.target.value as DesignStyle)}
                className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-3.5 py-2.5 text-sm text-[#181A1F]"
              >
                {DESIGN_STYLES.map((s) => (
                  <option key={s.id} value={s.id}>{s.id}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181A1F] mb-1">Color Theme</label>
              <select
                value={editTheme}
                onChange={(e) => setEditTheme(e.target.value as ColorTheme)}
                className="w-full rounded-xl border border-black/10 bg-[#F7F8F9] px-3.5 py-2.5 text-sm text-[#181A1F]"
              >
                {COLOR_THEMES.map((c) => (
                  <option key={c.id} value={c.id}>{c.id}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setSettingsOpen(false)} className="px-4 py-2.5 rounded-xl text-xs font-medium text-[#6B7280] hover:bg-[#F7F8F9] cursor-pointer">
                Close
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#98D8BE] hover:bg-[#82CCA9] text-xs font-semibold text-[#181A1F] cursor-pointer"
              >
                {savedToast ? <><Check className="w-3.5 h-3.5" /> Saved</> : savingProfile ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </form>
        </div>
      </ModalShell>
    </div>
  );
};

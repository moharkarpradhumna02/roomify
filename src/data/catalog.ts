import {
  ColorTheme,
  DesignStyle,
  FloorMaterialId,
  FurnitureElementType,
  FurnitureItem,
  RoomConfig,
  RoomProject,
  RoomType,
  WallMaterialId,
} from '../types/roomify';

export interface MaterialSwatch<T extends string> {
  id: T;
  name: string;
  color: string;
  accentColor: string;
  roughness: number;
  pattern: 'solid' | 'stone' | 'fluted' | 'herringbone' | 'terrazzo' | 'marble';
}

export const WALL_MATERIALS: MaterialSwatch<WallMaterialId>[] = [
  { id: 'alabaster', name: 'Alabaster White', color: '#EAE8E3', accentColor: '#2B423A', roughness: 0.85, pattern: 'solid' },
  { id: 'travertine', name: 'Warm Travertine', color: '#DDD3C4', accentColor: '#8C7A65', roughness: 0.78, pattern: 'stone' },
  { id: 'fluted-oak', name: 'Fluted Oak', color: '#C69E73', accentColor: '#8B6542', roughness: 0.65, pattern: 'fluted' },
  { id: 'slate-blue', name: 'Nordic Slate', color: '#6F8291', accentColor: '#485A68', roughness: 0.8, pattern: 'solid' },
  { id: 'concrete', name: 'Soft Concrete', color: '#D2D4D7', accentColor: '#A6AAB0', roughness: 0.9, pattern: 'stone' },
  { id: 'mint-sage', name: 'Roomify Sage', color: '#C7E6D8', accentColor: '#4C7E69', roughness: 0.82, pattern: 'solid' },
];

export const FLOOR_MATERIALS: MaterialSwatch<FloorMaterialId>[] = [
  { id: 'herringbone', name: 'Herringbone Oak', color: '#B4885B', accentColor: '#8A623B', roughness: 0.55, pattern: 'herringbone' },
  { id: 'matte-white', name: 'Matte Microcement', color: '#EFEFEF', accentColor: '#D6D8DC', roughness: 0.75, pattern: 'solid' },
  { id: 'terrazzo', name: 'Warm Terrazzo', color: '#DFD2C3', accentColor: '#9E7F66', roughness: 0.45, pattern: 'terrazzo' },
  { id: 'marble', name: 'Calacatta Marble', color: '#F3F1ED', accentColor: '#C9C4BC', roughness: 0.25, pattern: 'marble' },
  { id: 'slate-stone', name: 'Charcoal Slate', color: '#5D626B', accentColor: '#3D4148', roughness: 0.72, pattern: 'stone' },
];

export interface FurnitureCatalogItem {
  type: FurnitureElementType;
  name: string;
  material: string;
  category: 'Seating' | 'Tables' | 'Architectural' | 'Decor' | 'Bedroom' | 'Workspace';
  defaultColor: string;
  dimensionsLabel: string;
}

export const FURNITURE_CATALOG: FurnitureCatalogItem[] = [
  { type: 'sofa', name: 'Sienna Bouclé Sofa', material: 'Sage Bouclé & Walnut', category: 'Seating', defaultColor: '#4E5B56', dimensionsLabel: '210 × 90 cm' },
  { type: 'armchair', name: 'Copenhagen Barrel Chair', material: 'Terracotta Linen & Oak', category: 'Seating', defaultColor: '#C97B49', dimensionsLabel: '80 × 80 cm' },
  { type: 'coffee-table', name: 'Travertine Pebble Table', material: 'Honed Travertine & Oak', category: 'Tables', defaultColor: '#EFEBE3', dimensionsLabel: '110 × 65 cm' },
  { type: 'bed', name: 'Channel-Tufted Bed', material: 'Belgian Linen & Walnut', category: 'Bedroom', defaultColor: '#EAE6DF', dimensionsLabel: '180 × 210 cm' },
  { type: 'plant', name: 'Mediterranean Olive Tree', material: 'Ribbed Ceramic Planter', category: 'Decor', defaultColor: '#457653', dimensionsLabel: '45 × 120 cm' },
  { type: 'window', name: 'Steel Grid Window', material: 'Matte Steel & Oak Sill', category: 'Architectural', defaultColor: '#4A5158', dimensionsLabel: '140 × 160 cm' },
  { type: 'pendant-light', name: 'Brass Dome Pendant', material: 'Spun Metal & Brass', category: 'Decor', defaultColor: '#24282C', dimensionsLabel: '35 × 40 cm' },
  { type: 'desk', name: 'Walnut Atelier Desk', material: 'Solid Oak & Steel', category: 'Workspace', defaultColor: '#B88F64', dimensionsLabel: '150 × 70 cm' },
  { type: 'bookshelf', name: 'Fluted Walnut Credenza', material: 'Walnut & Brushed Brass', category: 'Tables', defaultColor: '#6E4C32', dimensionsLabel: '140 × 45 cm' },
  { type: 'rug', name: 'Handwoven Bouclé Rug', material: 'Natural Wool Blend', category: 'Decor', defaultColor: '#D6C7B2', dimensionsLabel: '240 × 170 cm' },
];

export const DESIGN_STYLES: { id: DesignStyle; tagline: string; accent: string }[] = [
  { id: 'Modern Mint', tagline: 'Crisp architectural lines with botanical mint accents', accent: '#98D8BE' },
  { id: 'Scandinavian', tagline: 'Warm oak woods, airy daylight and soft textiles', accent: '#D4B48C' },
  { id: 'Japandi', tagline: 'Serene low-profile silhouettes and organic textures', accent: '#95A792' },
  { id: 'Minimalist Luxury', tagline: 'Calacatta stone, fluted paneling and sculptural lighting', accent: '#C8C2B8' },
  { id: 'Warm Organic', tagline: 'Travertine, terracotta and soft curved upholstery', accent: '#C68B6B' },
];

export const COLOR_THEMES: { id: ColorTheme; swatches: string[] }[] = [
  { id: 'Mint Sanctuary', swatches: ['#98D8BE', '#2B423A', '#F7F8F9', '#B4885B'] },
  { id: 'Warm Alabaster', swatches: ['#EAE6DF', '#8C7A65', '#4E5B56', '#DDD3C4'] },
  { id: 'Sage & Oak', swatches: ['#A6C9B5', '#C69E73', '#2F3E37', '#F2F5F3'] },
  { id: 'Nordic Slate', swatches: ['#6F8291', '#D2D4D7', '#181A1F', '#E2E8F0'] },
];

export function createSampleFurnitureForRoom(roomType: RoomType, style: DesignStyle): FurnitureItem[] {
  const sofaColor = style === 'Modern Mint' ? '#4C5E57' : style === 'Warm Organic' ? '#7E6A5C' : '#535A61';
  const uid = () => Math.random().toString(36).slice(2, 9);

  if (roomType === 'Bedroom') {
    return [
      { id: uid(), type: 'window', label: 'Panoramic Window', posX: 0, posY: 0, posZ: -2.25, rotY: 0, scale: 1 },
      { id: uid(), type: 'rug', label: 'Woven Rug', posX: 0, posY: 0, posZ: 0.2, rotY: 0, scale: 1.05, color: '#DDD1C2' },
      { id: uid(), type: 'bed', label: 'Platform Bed', posX: -0.2, posY: 0, posZ: -0.6, rotY: 0, scale: 1, color: '#EAE6DF' },
      { id: uid(), type: 'armchair', label: 'Reading Chair', posX: 1.45, posY: 0, posZ: 0.9, rotY: -0.7, scale: 1, color: sofaColor },
      { id: uid(), type: 'plant', label: 'Fiddle Leaf Fig', posX: -1.7, posY: 0, posZ: -1.6, rotY: 0, scale: 1.1 },
      { id: uid(), type: 'pendant-light', label: 'Pendant Light', posX: 1.1, posY: 0, posZ: -0.9, rotY: 0, scale: 1 },
    ];
  }

  if (roomType === 'Office') {
    return [
      { id: uid(), type: 'window', label: 'Studio Window', posX: 0, posY: 0, posZ: -2.25, rotY: 0, scale: 1 },
      { id: uid(), type: 'desk', label: 'Studio Desk', posX: 0, posY: 0, posZ: -0.8, rotY: 0, scale: 1, color: '#C79F74' },
      { id: uid(), type: 'armchair', label: 'Task Chair', posX: 0, posY: 0, posZ: 0.25, rotY: Math.PI, scale: 1, color: sofaColor },
      { id: uid(), type: 'bookshelf', label: 'Credenza', posX: -1.6, posY: 0, posZ: 0.6, rotY: Math.PI / 2, scale: 1 },
      { id: uid(), type: 'plant', label: 'Monstera Plant', posX: 1.6, posY: 0, posZ: -1.5, rotY: 0, scale: 1 },
      { id: uid(), type: 'pendant-light', label: 'Task Pendant', posX: 0, posY: 0, posZ: -0.8, rotY: 0, scale: 1 },
    ];
  }

  // Living Room / Kitchen / Custom default matching screenshot aesthetic
  return [
    { id: uid(), type: 'window', label: 'Grid Window Left', posX: -0.2, posY: 0, posZ: -2.25, rotY: 0, scale: 1 },
    { id: uid(), type: 'window', label: 'Grid Window Right', posX: -2.25, posY: 0, posZ: -0.2, rotY: Math.PI / 2, scale: 1 },
    { id: uid(), type: 'rug', label: 'Oak Woven Rug', posX: 0.15, posY: 0, posZ: 0.25, rotY: 0, scale: 1, color: '#D6C7B2' },
    { id: uid(), type: 'sofa', label: 'Sectional Sofa', posX: -0.95, posY: 0, posZ: 0.35, rotY: Math.PI / 2.8, scale: 1, color: sofaColor },
    { id: uid(), type: 'sofa', label: 'Lounge Loveseat', posX: 0.85, posY: 0, posZ: -1.05, rotY: 0, scale: 0.85, color: sofaColor },
    { id: uid(), type: 'coffee-table', label: 'Sculpted Table', posX: 0.35, posY: 0, posZ: 0.45, rotY: 0.2, scale: 1, color: '#F3EFEA' },
    { id: uid(), type: 'armchair', label: 'Accent Chair', posX: 1.25, posY: 0, posZ: 0.4, rotY: -Math.PI / 2.5, scale: 0.95, color: sofaColor },
    { id: uid(), type: 'plant', label: 'Olive Tree', posX: -1.65, posY: 0, posZ: -1.6, rotY: 0, scale: 1.15 },
    { id: uid(), type: 'plant', label: 'Ficus Plant', posX: 0.15, posY: 0, posZ: 1.4, rotY: 0, scale: 0.95 },
    { id: uid(), type: 'pendant-light', label: 'Cone Pendant', posX: -0.35, posY: 0, posZ: -0.65, rotY: 0, scale: 1 },
    { id: uid(), type: 'pendant-light', label: 'Accent Pendant', posX: 0.6, posY: 0, posZ: -0.35, rotY: 0, scale: 0.9 },
  ];
}

export function buildDefaultRoomConfig(
  name: string,
  roomType: RoomType,
  width = 230,
  length = 230,
  height = 180,
  style: DesignStyle = 'Modern Mint',
  startWithSample = true
): RoomConfig {
  return {
    id: 'room-' + Math.random().toString(36).slice(2, 9),
    name,
    roomType,
    width,
    length,
    height,
    wallMaterial: style === 'Warm Organic' ? 'travertine' : 'alabaster',
    floorMaterial: style === 'Minimalist Luxury' ? 'marble' : 'herringbone',
    lightingPreset: 'Daylight',
    lightingIntensity: 1.0,
    furniture: startWithSample ? createSampleFurnitureForRoom(roomType, style) : [],
    notes: [],
  };
}

export function createStarterProjects(userId: string): RoomProject[] {
  const now = new Date().toISOString();
  const living = buildDefaultRoomConfig('Living room', 'Living Room', 230, 230, 180, 'Modern Mint', true);
  const bedroom = buildDefaultRoomConfig('Bed room', 'Bedroom', 280, 320, 180, 'Scandinavian', true);

  const projects: RoomProject[] = [
    {
      id: 'proj-villa-living',
      userId,
      title: 'Villa Living Room',
      roomType: 'Living Room',
      style: 'Modern Mint',
      colorTheme: 'Mint Sanctuary',
      isSavedDesign: true,
      rooms: [living, bedroom],
      activeRoomId: living.id,
      lastEditedAt: now,
      createdAt: now,
    },
    {
      id: 'proj-nordic-suite',
      userId,
      title: 'Nordic Primary Suite',
      roomType: 'Bedroom',
      style: 'Scandinavian',
      colorTheme: 'Warm Alabaster',
      isSavedDesign: true,
      rooms: [bedroom],
      activeRoomId: bedroom.id,
      lastEditedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      id: 'proj-atelier-office',
      userId,
      title: 'Botanical Atelier Office',
      roomType: 'Office',
      style: 'Japandi',
      colorTheme: 'Sage & Oak',
      isSavedDesign: false,
      rooms: [buildDefaultRoomConfig('Studio Office', 'Office', 260, 240, 190, 'Japandi', true)],
      activeRoomId: '',
      lastEditedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    },
  ];
  return projects.map((p) => ({ ...p, activeRoomId: p.rooms[0].id }));
}

export interface RoomTemplate {
  id: string;
  title: string;
  roomType: RoomType;
  style: DesignStyle;
  colorTheme: ColorTheme;
  dimensions: { width: number; length: number; height: number };
  description: string;
}

export const ROOM_TEMPLATES: RoomTemplate[] = [
  {
    id: 'tpl-villa-mint',
    title: 'Villa Living Room',
    roomType: 'Living Room',
    style: 'Modern Mint',
    colorTheme: 'Mint Sanctuary',
    dimensions: { width: 230, length: 230, height: 180 },
    description: 'Signature Roomify living space with herringbone oak, wainscoting and botanicals.',
  },
  {
    id: 'tpl-scandi-bed',
    title: 'Serene Nordic Bedroom',
    roomType: 'Bedroom',
    style: 'Scandinavian',
    colorTheme: 'Warm Alabaster',
    dimensions: { width: 280, length: 320, height: 180 },
    description: 'Soft linen platform bed, warm oak accents and panoramic daylight.',
  },
  {
    id: 'tpl-japandi-office',
    title: 'Japandi Creative Studio',
    roomType: 'Office',
    style: 'Japandi',
    colorTheme: 'Sage & Oak',
    dimensions: { width: 260, length: 240, height: 190 },
    description: 'Calm minimalist workspace with credenza storage and sculptural lighting.',
  },
];

export type AppRoute =
  | 'signup'
  | 'login'
  | 'welcome'
  | 'onboarding'
  | 'dashboard'
  | 'editor';

export type RoomType =
  | 'Living Room'
  | 'Bedroom'
  | 'Kitchen'
  | 'Office'
  | 'Custom Room';

export type DesignStyle =
  | 'Modern Mint'
  | 'Scandinavian'
  | 'Japandi'
  | 'Minimalist Luxury'
  | 'Warm Organic';

export type ColorTheme =
  | 'Mint Sanctuary'
  | 'Warm Alabaster'
  | 'Sage & Oak'
  | 'Nordic Slate';

export type WallMaterialId =
  | 'alabaster'
  | 'travertine'
  | 'fluted-oak'
  | 'slate-blue'
  | 'concrete'
  | 'mint-sage';

export type FloorMaterialId =
  | 'herringbone'
  | 'matte-white'
  | 'terrazzo'
  | 'marble'
  | 'slate-stone';

export type FurnitureElementType =
  | 'sofa'
  | 'armchair'
  | 'coffee-table'
  | 'bed'
  | 'plant'
  | 'window'
  | 'pendant-light'
  | 'desk'
  | 'bookshelf'
  | 'rug';

export type LightingPreset = 'Daylight' | 'Golden Hour' | 'Evening Warm' | 'Studio';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  preferredStyle: DesignStyle;
  colorTheme: ColorTheme;
  defaultUnit: 'cm' | 'm';
  createdAt: string;
}

export interface FurnitureItem {
  id: string;
  type: FurnitureElementType;
  label: string;
  posX: number;
  posY: number;
  posZ: number;
  rotY: number;
  scale: number;
  color?: string;
}

export interface RoomNote {
  id: string;
  text: string;
  posX: number;
  posZ: number;
}

export interface RoomConfig {
  id: string;
  name: string;
  roomType: RoomType;
  width: number;  // cm
  length: number; // cm
  height: number; // cm
  wallMaterial: WallMaterialId;
  floorMaterial: FloorMaterialId;
  lightingPreset: LightingPreset;
  lightingIntensity: number;
  furniture: FurnitureItem[];
  notes: RoomNote[];
}

export interface RoomProject {
  id: string;
  userId: string;
  title: string;
  roomType: RoomType;
  style: DesignStyle;
  colorTheme: ColorTheme;
  isSavedDesign: boolean;
  thumbnailDataUrl?: string;
  rooms: RoomConfig[];
  activeRoomId: string;
  lastEditedAt: string;
  createdAt: string;
}

export interface SavedDesign {
  id: string;
  projectId: string;
  name: string;
  style: DesignStyle;
  roomType: RoomType;
  thumbnailDataUrl?: string;
  createdAt: string;
}

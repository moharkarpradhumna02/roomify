import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { createStarterProjects } from '../data/catalog';
import {
  ColorTheme,
  DesignStyle,
  RoomProject,
  SavedDesign,
  UserProfile,
} from '../types/roomify';

const LOCAL_USERS_KEY = 'roomify_local_users_v1';
const LOCAL_SESSION_KEY = 'roomify_local_session_v1';
const LOCAL_PROJECTS_PREFIX = 'roomify_projects_v1_';
const LOCAL_SAVED_PREFIX = 'roomify_saved_v1_';

interface LocalUserRecord {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  preferredStyle: DesignStyle;
  colorTheme: ColorTheme;
  defaultUnit: 'cm' | 'm';
  createdAt: string;
}

function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return 'rf_' + Math.abs(hash).toString(36);
}

function readLocalUsers(): LocalUserRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalUserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users: LocalUserRecord[]): void {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function getActiveStorage(remember: boolean): Storage {
  return remember ? localStorage : sessionStorage;
}

export async function getCurrentSessionUser(): Promise<UserProfile | null> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.auth.getUser();
    if (error || !data.user) return null;
    const u = data.user;
    const { data: profile } = await sb
      .from('profiles')
      .select('full_name, email, created_at')
      .eq('id', u.id)
      .maybeSingle();
    const { data: prefs } = await sb
      .from('user_preferences')
      .select('preferred_style, color_theme, default_unit')
      .eq('user_id', u.id)
      .maybeSingle();
    return {
      id: u.id,
      fullName: profile?.full_name || (u.user_metadata?.full_name as string) || u.email?.split('@')[0] || 'Designer',
      email: profile?.email || u.email || '',
      preferredStyle: (prefs?.preferred_style as DesignStyle) || 'Modern Mint',
      colorTheme: (prefs?.color_theme as ColorTheme) || 'Mint Sanctuary',
      defaultUnit: (prefs?.default_unit as 'cm' | 'm') || 'cm',
      createdAt: profile?.created_at || u.created_at,
    };
  }

  // Local fallback session check (localStorage or sessionStorage)
  const raw = localStorage.getItem(LOCAL_SESSION_KEY) || sessionStorage.getItem(LOCAL_SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as { userId: string };
    const users = readLocalUsers();
    const found = users.find((u) => u.id === session.userId);
    if (!found) return null;
    return {
      id: found.id,
      fullName: found.fullName,
      email: found.email,
      preferredStyle: found.preferredStyle,
      colorTheme: found.colorTheme,
      defaultUnit: found.defaultUnit,
      createdAt: found.createdAt,
    };
  } catch {
    return null;
  }
}

export async function signUpUser(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{ user: UserProfile | null; error: string | null }> {
  const email = params.email.trim().toLowerCase();
  const fullName = params.fullName.trim();

  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.auth.signUp({
      email,
      password: params.password,
      options: {
        data: { full_name: fullName },
      },
    });
    if (error) return { user: null, error: error.message };
    if (!data.user) return { user: null, error: 'Unable to create account. Please try again.' };
    const profile: UserProfile = {
      id: data.user.id,
      fullName,
      email,
      preferredStyle: 'Modern Mint',
      colorTheme: 'Mint Sanctuary',
      defaultUnit: 'cm',
      createdAt: new Date().toISOString(),
    };
    return { user: profile, error: null };
  }

  // Local fallback
  await new Promise((r) => setTimeout(r, 550));
  const users = readLocalUsers();
  if (users.some((u) => u.email === email)) {
    return { user: null, error: 'An account with this email already exists. Please sign in.' };
  }
  const newUser: LocalUserRecord = {
    id: 'usr_' + Math.random().toString(36).slice(2, 11),
    fullName,
    email,
    passwordHash: simpleHash(params.password),
    preferredStyle: 'Modern Mint',
    colorTheme: 'Mint Sanctuary',
    defaultUnit: 'cm',
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  writeLocalUsers(users);
  localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({ userId: newUser.id }));

  // Seed starter projects for the new user so their dashboard is rich immediately
  const starters = createStarterProjects(newUser.id);
  localStorage.setItem(LOCAL_PROJECTS_PREFIX + newUser.id, JSON.stringify(starters));

  return {
    user: {
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
      preferredStyle: newUser.preferredStyle,
      colorTheme: newUser.colorTheme,
      defaultUnit: newUser.defaultUnit,
      createdAt: newUser.createdAt,
    },
    error: null,
  };
}

export async function signInUser(params: {
  email: string;
  password: string;
  remember: boolean;
}): Promise<{ user: UserProfile | null; error: string | null }> {
  const email = params.email.trim().toLowerCase();

  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.auth.signInWithPassword({
      email,
      password: params.password,
    });
    if (error) return { user: null, error: error.message };
    if (!data.user) return { user: null, error: 'Invalid login credentials.' };
    const profile = await getCurrentSessionUser();
    return { user: profile, error: null };
  }

  // Local fallback
  await new Promise((r) => setTimeout(r, 450));
  const users = readLocalUsers();
  const found = users.find((u) => u.email === email);
  if (!found || found.passwordHash !== simpleHash(params.password)) {
    return { user: null, error: 'Invalid email or password. Please check your credentials.' };
  }

  localStorage.removeItem(LOCAL_SESSION_KEY);
  sessionStorage.removeItem(LOCAL_SESSION_KEY);
  getActiveStorage(params.remember).setItem(LOCAL_SESSION_KEY, JSON.stringify({ userId: found.id }));

  return {
    user: {
      id: found.id,
      fullName: found.fullName,
      email: found.email,
      preferredStyle: found.preferredStyle,
      colorTheme: found.colorTheme,
      defaultUnit: found.defaultUnit,
      createdAt: found.createdAt,
    },
    error: null,
  };
}

export async function signInWithGoogle(): Promise<{ error: string | null }> {
  const sb = getSupabaseClient();
  if (!sb) {
    return { error: 'Google sign-in is only available when Supabase OAuth is configured.' };
  }
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  return { error: error ? error.message : null };
}

export async function requestPasswordReset(email: string): Promise<{ error: string | null; message: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: window.location.origin,
    });
    if (error) return { error: error.message, message: '' };
    return { error: null, message: `Password reset instructions sent to ${cleanEmail}.` };
  }

  await new Promise((r) => setTimeout(r, 400));
  const users = readLocalUsers();
  if (!users.some((u) => u.email === cleanEmail)) {
    return { error: 'No account found with that email address.', message: '' };
  }
  return { error: null, message: `Reset link prepared for ${cleanEmail} (local preview mode).` };
}

export async function signOutUser(): Promise<void> {
  const sb = getSupabaseClient();
  if (sb) {
    await sb.auth.signOut();
  }
  localStorage.removeItem(LOCAL_SESSION_KEY);
  sessionStorage.removeItem(LOCAL_SESSION_KEY);
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<Pick<UserProfile, 'fullName' | 'preferredStyle' | 'colorTheme' | 'defaultUnit'>>
): Promise<UserProfile | null> {
  const sb = getSupabaseClient();
  if (sb) {
    if (updates.fullName !== undefined) {
      await sb.from('profiles').update({ full_name: updates.fullName, updated_at: new Date().toISOString() }).eq('id', userId);
    }
    if (updates.preferredStyle || updates.colorTheme || updates.defaultUnit) {
      await sb.from('user_preferences').update({
        ...(updates.preferredStyle ? { preferred_style: updates.preferredStyle } : {}),
        ...(updates.colorTheme ? { color_theme: updates.colorTheme } : {}),
        ...(updates.defaultUnit ? { default_unit: updates.defaultUnit } : {}),
        updated_at: new Date().toISOString(),
      }).eq('user_id', userId);
    }
    return getCurrentSessionUser();
  }

  const users = readLocalUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  users[idx] = {
    ...users[idx],
    ...(updates.fullName !== undefined ? { fullName: updates.fullName } : {}),
    ...(updates.preferredStyle ? { preferredStyle: updates.preferredStyle } : {}),
    ...(updates.colorTheme ? { colorTheme: updates.colorTheme } : {}),
    ...(updates.defaultUnit ? { defaultUnit: updates.defaultUnit } : {}),
  };
  writeLocalUsers(users);
  const u = users[idx];
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    preferredStyle: u.preferredStyle,
    colorTheme: u.colorTheme,
    defaultUnit: u.defaultUnit,
    createdAt: u.createdAt,
  };
}

// --- Projects & Saved Designs Persistence ---

export async function fetchUserProjects(userId: string): Promise<RoomProject[]> {
  const sb = getSupabaseClient();
  if (sb && isSupabaseConfigured()) {
    const { data: projectsData } = await sb
      .from('room_projects')
      .select('*')
      .eq('user_id', userId)
      .order('last_edited_at', { ascending: false });

    if (projectsData && projectsData.length > 0) {
      const results: RoomProject[] = [];
      for (const proj of projectsData) {
        const { data: roomsData } = await sb
          .from('room_dimensions')
          .select('*')
          .eq('project_id', proj.id);
        const { data: furnData } = await sb
          .from('furniture_placements')
          .select('*')
          .eq('project_id', proj.id);

        const rooms = (roomsData || []).map((r) => ({
          id: r.id,
          name: r.room_name,
          roomType: proj.room_type,
          width: Number(r.width),
          length: Number(r.length),
          height: Number(r.height),
          wallMaterial: r.wall_material,
          floorMaterial: r.floor_material,
          lightingPreset: r.lighting_preset,
          lightingIntensity: Number(r.lighting_intensity),
          furniture: (furnData || [])
            .filter((f) => f.room_id === r.id)
            .map((f) => ({
              id: f.id,
              type: f.element_type,
              label: f.label,
              posX: Number(f.pos_x),
              posY: Number(f.pos_y),
              posZ: Number(f.pos_z),
              rotY: Number(f.rot_y),
              scale: Number(f.scale),
              color: f.color || undefined,
            })),
          notes: [],
        }));

        if (rooms.length > 0) {
          results.push({
            id: proj.id,
            userId: proj.user_id,
            title: proj.title,
            roomType: proj.room_type,
            style: proj.style,
            colorTheme: proj.color_theme,
            isSavedDesign: proj.is_saved_design,
            thumbnailDataUrl: proj.thumbnail_data_url || undefined,
            rooms,
            activeRoomId: rooms[0].id,
            lastEditedAt: proj.last_edited_at,
            createdAt: proj.created_at,
          });
        }
      }
      return results;
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_PROJECTS_PREFIX + userId);
    if (raw) return JSON.parse(raw) as RoomProject[];
  } catch {
    // ignore
  }
  const starters = createStarterProjects(userId);
  localStorage.setItem(LOCAL_PROJECTS_PREFIX + userId, JSON.stringify(starters));
  return starters;
}

export async function saveUserProject(project: RoomProject): Promise<RoomProject> {
  const updated: RoomProject = {
    ...project,
    lastEditedAt: new Date().toISOString(),
  };

  const sb = getSupabaseClient();
  if (sb && isSupabaseConfigured()) {
    await sb.from('room_projects').upsert({
      id: updated.id,
      user_id: updated.userId,
      title: updated.title,
      room_type: updated.roomType,
      style: updated.style,
      color_theme: updated.colorTheme,
      thumbnail_data_url: updated.thumbnailDataUrl || null,
      is_saved_design: updated.isSavedDesign,
      last_edited_at: updated.lastEditedAt,
      updated_at: updated.lastEditedAt,
    });

    for (const room of updated.rooms) {
      await sb.from('room_dimensions').upsert({
        id: room.id,
        project_id: updated.id,
        user_id: updated.userId,
        room_name: room.name,
        width: room.width,
        length: room.length,
        height: room.height,
        wall_material: room.wallMaterial,
        floor_material: room.floorMaterial,
        lighting_preset: room.lightingPreset,
        lighting_intensity: room.lightingIntensity,
        updated_at: updated.lastEditedAt,
      });

      await sb.from('furniture_placements').delete().eq('room_id', room.id);
      if (room.furniture.length > 0) {
        await sb.from('furniture_placements').insert(
          room.furniture.map((f) => ({
            id: f.id,
            project_id: updated.id,
            room_id: room.id,
            user_id: updated.userId,
            element_type: f.type,
            label: f.label,
            pos_x: f.posX,
            pos_y: f.posY,
            pos_z: f.posZ,
            rot_y: f.rotY,
            scale: f.scale,
            color: f.color || null,
          }))
        );
      }
    }
  }

  // Always mirror in localStorage for instant responsiveness
  const existing = await fetchLocalOnlyProjects(updated.userId);
  const idx = existing.findIndex((p) => p.id === updated.id);
  if (idx >= 0) existing[idx] = updated;
  else existing.unshift(updated);
  localStorage.setItem(LOCAL_PROJECTS_PREFIX + updated.userId, JSON.stringify(existing));

  return updated;
}

async function fetchLocalOnlyProjects(userId: string): Promise<RoomProject[]> {
  try {
    const raw = localStorage.getItem(LOCAL_PROJECTS_PREFIX + userId);
    return raw ? (JSON.parse(raw) as RoomProject[]) : [];
  } catch {
    return [];
  }
}

export async function fetchSavedDesigns(userId: string): Promise<SavedDesign[]> {
  try {
    const raw = localStorage.getItem(LOCAL_SAVED_PREFIX + userId);
    if (raw) return JSON.parse(raw) as SavedDesign[];
  } catch {
    // ignore
  }
  return [];
}

export async function saveDesignSnapshot(userId: string, project: RoomProject): Promise<SavedDesign> {
  const snapshot: SavedDesign = {
    id: 'sav_' + Math.random().toString(36).slice(2, 9),
    projectId: project.id,
    name: `${project.title} — Snapshot`,
    style: project.style,
    roomType: project.roomType,
    thumbnailDataUrl: project.thumbnailDataUrl,
    createdAt: new Date().toISOString(),
  };

  const sb = getSupabaseClient();
  if (sb && isSupabaseConfigured()) {
    await sb.from('saved_designs').insert({
      id: snapshot.id,
      user_id: userId,
      project_id: project.id,
      name: snapshot.name,
      snapshot_json: project,
      thumbnail_data_url: project.thumbnailDataUrl || null,
    });
  }

  const list = await fetchSavedDesigns(userId);
  list.unshift(snapshot);
  localStorage.setItem(LOCAL_SAVED_PREFIX + userId, JSON.stringify(list.slice(0, 12)));
  return snapshot;
}

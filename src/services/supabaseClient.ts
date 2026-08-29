import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { UserProfile, WatchlistRecord, CloseApproachAlert } from '../types/auth';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Determine if real Supabase credentials are configured
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http') &&
  supabaseAnonKey.length > 20 &&
  !supabaseUrl.includes('placeholder')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Mock storage keys for local simulation
const MOCK_STORAGE_USER = 'cosmic_watch_mock_user';
const MOCK_STORAGE_WATCHLIST = 'cosmic_watch_mock_watchlist';

/**
 * Get current session user
 */
export async function getCurrentUser(): Promise<UserProfile | null> {
  if (isSupabaseConfigured && supabase) {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session?.user) return null;
    return {
      id: session.user.id,
      email: session.user.email || 'operator@nasa.gov',
      created_at: session.user.created_at
    };
  }

  // Fallback / Mock
  try {
    const saved = localStorage.getItem(MOCK_STORAGE_USER);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

/**
 * Sign up with email & password
 */
export async function signUpUser(email: string, password: string): Promise<{ user: UserProfile | null; error?: string }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { user: null, error: error.message };
    if (!data.user) return { user: null, error: 'Registration incomplete' };
    return {
      user: {
        id: data.user.id,
        email: data.user.email || email,
        created_at: data.user.created_at
      }
    };
  }

  // Fallback Mock Sign Up
  if (!email.includes('@') || password.length < 6) {
    return { user: null, error: 'Password must be at least 6 characters.' };
  }
  const mockUser: UserProfile = {
    id: 'usr_' + Math.random().toString(36).substring(2, 10),
    email,
    created_at: new Date().toISOString()
  };
  localStorage.setItem(MOCK_STORAGE_USER, JSON.stringify(mockUser));
  return { user: mockUser };
}

/**
 * Sign in with email & password
 */
export async function signInUser(email: string, password: string): Promise<{ user: UserProfile | null; error?: string }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { user: null, error: error.message };
    if (!data.user) return { user: null, error: 'Invalid login' };
    return {
      user: {
        id: data.user.id,
        email: data.user.email || email,
        created_at: data.user.created_at
      }
    };
  }

  // Fallback Mock Sign In
  if (!email.includes('@') || password.length < 4) {
    return { user: null, error: 'Invalid email or password.' };
  }
  const mockUser: UserProfile = {
    id: 'usr_' + Math.random().toString(36).substring(2, 10),
    email,
    created_at: new Date().toISOString()
  };
  localStorage.setItem(MOCK_STORAGE_USER, JSON.stringify(mockUser));
  return { user: mockUser };
}

/**
 * Sign out
 */
export async function signOutUser(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
  }
  localStorage.removeItem(MOCK_STORAGE_USER);
}

/**
 * Fetch Watchlist for a user
 */
export async function fetchWatchlist(userId: string): Promise<WatchlistRecord[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('watchlist')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase watchlist fetch error:', error);
      return [];
    }
    return (data || []) as WatchlistRecord[];
  }

  // Fallback Mock Watchlist
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_WATCHLIST);
    const list: WatchlistRecord[] = raw ? JSON.parse(raw) : [];
    return list.filter((item) => item.user_id === userId);
  } catch {
    return [];
  }
}

/**
 * Add asteroid to watchlist
 */
export async function addToWatchlist(item: {
  userId: string;
  asteroidId: string;
  asteroidName: string;
  closeApproachDate: string;
  isHazardous?: boolean;
  missDistanceKm?: number;
  missDistanceLunar?: number;
  estimatedDiameterMaxM?: number;
  velocityKms?: number;
}): Promise<{ record: WatchlistRecord | null; error?: string }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('watchlist')
      .insert({
        user_id: item.userId,
        asteroid_id: item.asteroidId,
        asteroid_name: item.asteroidName,
        close_approach_date: item.closeApproachDate,
        is_hazardous: item.isHazardous || false,
        miss_distance_km: item.missDistanceKm,
        miss_distance_lunar: item.missDistanceLunar,
        estimated_diameter_max_m: item.estimatedDiameterMaxM,
        velocity_kms: item.velocityKms
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return { record: null, error: 'Asteroid is already in your watchlist.' };
      }
      return { record: null, error: error.message };
    }
    return { record: data as WatchlistRecord };
  }

  // Fallback Mock Add
  const raw = localStorage.getItem(MOCK_STORAGE_WATCHLIST);
  const list: WatchlistRecord[] = raw ? JSON.parse(raw) : [];

  if (list.some((r) => r.user_id === item.userId && r.asteroid_id === item.asteroidId)) {
    return { record: null, error: 'Asteroid is already in your watchlist.' };
  }

  const newRecord: WatchlistRecord = {
    id: 'wl_' + Math.random().toString(36).substring(2, 10),
    user_id: item.userId,
    asteroid_id: item.asteroidId,
    asteroid_name: item.asteroidName,
    close_approach_date: item.closeApproachDate,
    is_hazardous: item.isHazardous,
    miss_distance_km: item.missDistanceKm,
    miss_distance_lunar: item.missDistanceLunar,
    estimated_diameter_max_m: item.estimatedDiameterMaxM,
    velocity_kms: item.velocityKms,
    created_at: new Date().toISOString()
  };

  list.unshift(newRecord);
  localStorage.setItem(MOCK_STORAGE_WATCHLIST, JSON.stringify(list));
  return { record: newRecord };
}

/**
 * Remove asteroid from watchlist
 */
export async function removeFromWatchlist(recordId: string, userId: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('watchlist')
      .delete()
      .eq('id', recordId)
      .eq('user_id', userId);

    return !error;
  }

  // Fallback Mock Remove
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_WATCHLIST);
    const list: WatchlistRecord[] = raw ? JSON.parse(raw) : [];
    const filtered = list.filter((r) => !(r.id === recordId && r.user_id === userId));
    localStorage.setItem(MOCK_STORAGE_WATCHLIST, JSON.stringify(filtered));
    return true;
  } catch {
    return false;
  }
}

/**
 * Check for watched asteroids with close approach within next 7 days
 */
export function checkUpcomingApproaches(watchlist: WatchlistRecord[]): CloseApproachAlert[] {
  const now = new Date();
  const alerts: CloseApproachAlert[] = [];

  watchlist.forEach((item) => {
    if (!item.close_approach_date) return;

    const approachDate = new Date(item.close_approach_date);
    const diffMs = approachDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays >= 0 && diffDays <= 7) {
      alerts.push({
        asteroid_id: item.asteroid_id,
        asteroid_name: item.asteroid_name,
        close_approach_date: item.close_approach_date,
        daysRemaining: diffDays,
        miss_distance_km: item.miss_distance_km,
        is_hazardous: item.is_hazardous
      });
    }
  });

  return alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
}

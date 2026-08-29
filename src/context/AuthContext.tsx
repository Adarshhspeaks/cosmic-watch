import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { WatchlistRecord, CloseApproachAlert } from '../types/auth';
import { soundFx } from '../services/soundEffects';

const STORAGE_KEY = 'cosmic_watch_radar_watchlist';

interface WatchlistContextType {
  watchlist: WatchlistRecord[];
  upcomingAlerts: CloseApproachAlert[];
  isWatchlistModalOpen: boolean;
  openWatchlistModal: () => void;
  closeWatchlistModal: () => void;
  toggleWatchlist: (item: {
    asteroidId: string;
    asteroidName: string;
    closeApproachDate: string;
    isHazardous?: boolean;
    missDistanceKm?: number;
    missDistanceLunar?: number;
    estimatedDiameterMaxM?: number;
    velocityKms?: number;
  }) => Promise<{ success: boolean; isAdded: boolean; error?: string }>;
  isAsteroidWatchlisted: (asteroidId: string) => boolean;
  dismissAlert: (asteroidId: string) => void;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

function checkApproaches(records: WatchlistRecord[]): CloseApproachAlert[] {
  const now = new Date();
  const alerts: CloseApproachAlert[] = [];

  records.forEach((record) => {
    if (!record.close_approach_date) return;
    const approachDate = new Date(record.close_approach_date);
    const diffMs = approachDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    // Alert if approach is within the next 7 days or today
    if (diffDays >= 0 && diffDays <= 7) {
      alerts.push({
        asteroid_id: record.asteroid_id,
        asteroid_name: record.asteroid_name,
        close_approach_date: record.close_approach_date,
        daysRemaining: diffDays,
        miss_distance_km: record.miss_distance_km,
        is_hazardous: record.is_hazardous
      });
    }
  });

  return alerts;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [watchlist, setWatchlist] = useState<WatchlistRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.warn('Failed to load watchlist from localStorage', e);
      return [];
    }
  });

  const [upcomingAlerts, setUpcomingAlerts] = useState<CloseApproachAlert[]>([]);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<Set<string>>(new Set());
  const [isWatchlistModalOpen, setIsWatchlistModalOpen] = useState(false);

  // Sync to localStorage and compute alerts whenever watchlist changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));
    } catch (e) {
      console.warn('Failed to save watchlist to localStorage', e);
    }
    setUpcomingAlerts(checkApproaches(watchlist));
  }, [watchlist]);

  const isAsteroidWatchlisted = useCallback(
    (asteroidId: string): boolean => {
      return watchlist.some((item) => item.asteroid_id === asteroidId);
    },
    [watchlist]
  );

  const toggleWatchlist = async (item: {
    asteroidId: string;
    asteroidName: string;
    closeApproachDate: string;
    isHazardous?: boolean;
    missDistanceKm?: number;
    missDistanceLunar?: number;
    estimatedDiameterMaxM?: number;
    velocityKms?: number;
  }) => {
    const existingIndex = watchlist.findIndex((r) => r.asteroid_id === item.asteroidId);

    if (existingIndex >= 0) {
      // Remove from watchlist
      setWatchlist((prev) => prev.filter((r) => r.asteroid_id !== item.asteroidId));
      setUpcomingAlerts((prev) => prev.filter((a) => a.asteroid_id !== item.asteroidId));
      soundFx.playBlip(550, 0.05);
      return { success: true, isAdded: false };
    } else {
      // Add to watchlist
      const newRecord: WatchlistRecord = {
        id: `local_${Date.now()}_${item.asteroidId}`,
        user_id: 'local_user',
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

      setWatchlist((prev) => [newRecord, ...prev]);
      soundFx.playSuccess();
      return { success: true, isAdded: true };
    }
  };

  const dismissAlert = (asteroidId: string) => {
    setDismissedAlertIds((prev) => new Set(prev).add(asteroidId));
  };

  const activeAlerts = upcomingAlerts.filter((a) => !dismissedAlertIds.has(a.asteroid_id));

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        upcomingAlerts: activeAlerts,
        isWatchlistModalOpen,
        openWatchlistModal: () => {
          soundFx.playBlip(750);
          setIsWatchlistModalOpen(true);
        },
        closeWatchlistModal: () => setIsWatchlistModalOpen(false),
        toggleWatchlist,
        isAsteroidWatchlisted,
        dismissAlert
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useAuth / useWatchlist must be used within an AuthProvider / WatchlistProvider');
  }
  return context;
};

export const useWatchlist = useAuth;
export const WatchlistProvider = AuthProvider;

import React from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  AlertTriangle,
  Star,
  Rocket,
  Globe
} from 'lucide-react';
import { useAsteroid } from '../../context/AsteroidContext';
import type { AsteroidCategory } from '../../types/asteroid';
import { soundFx } from '../../services/soundEffects';

export const CategoryTabs: React.FC = () => {
  const { selectedCategory, setSelectedCategory } = useAsteroid();

  const categories: { id: AsteroidCategory; label: string; icon: React.ReactNode; activeAccent: string }[] = [
    { id: 'all', label: 'All NEOs', icon: <Globe className="w-3.5 h-3.5" />, activeAccent: 'text-sky-300' },
    { id: 'approaches', label: 'Approaches', icon: <Sparkles className="w-3.5 h-3.5" />, activeAccent: 'text-sky-300' },
    { id: 'hazardous', label: 'Hazardous', icon: <AlertTriangle className="w-3.5 h-3.5" />, activeAccent: 'text-rose-300' },
    { id: 'famous', label: 'Famous', icon: <Star className="w-3.5 h-3.5" />, activeAccent: 'text-amber-300' },
    { id: 'missions', label: 'Missions', icon: <Rocket className="w-3.5 h-3.5" />, activeAccent: 'text-violet-300' }
  ];

  const handleSelect = (cat: AsteroidCategory) => {
    setSelectedCategory(cat);
    soundFx.playBlip(750, 0.03);
  };

  return (
    <nav className="pointer-events-auto max-w-[94vw] sm:max-w-full">
      <div className="hud-panel p-1 rounded-full flex items-center gap-0.5 text-[11px] sm:text-xs overflow-x-auto scrollbar-none touch-pan-x">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => handleSelect(cat.id)}
              className={`relative px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full flex items-center gap-1.5 font-medium whitespace-nowrap transition-colors ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="categoryTabPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white/12 border border-white/15"
                />
              )}
              <span className={`relative z-10 ${isActive ? cat.activeAccent : ''}`}>
                {cat.icon}
              </span>
              <span className="relative z-10">{cat.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

import React from 'react';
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

  const categories: { id: AsteroidCategory; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'all', label: 'ALL NEOS', icon: <Globe className="w-3 h-3" />, color: 'cyan' },
    { id: 'approaches', label: 'CLOSE APPROACHES', icon: <Sparkles className="w-3 h-3" />, color: 'cyan' },
    { id: 'hazardous', label: 'HAZARDOUS (PHA)', icon: <AlertTriangle className="w-3 h-3" />, color: 'red' },
    { id: 'famous', label: 'FAMOUS ASTEROIDS', icon: <Star className="w-3 h-3" />, color: 'amber' },
    { id: 'missions', label: 'SPACECRAFT MISSIONS', icon: <Rocket className="w-3 h-3" />, color: 'purple' }
  ];

  const handleSelect = (cat: AsteroidCategory) => {
    setSelectedCategory(cat);
    soundFx.playBlip(750, 0.03);
  };

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-full max-w-2xl px-3">
      <div className="hud-panel p-1.5 rounded-xl pointer-events-auto border border-cyan-500/25 shadow-xl backdrop-blur-md flex items-center justify-between gap-1 text-xs font-space-hud overflow-x-auto scrollbar-none">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => handleSelect(cat.id)}
              className={`flex-1 min-w-fit px-3 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all font-bold tracking-wide uppercase ${
                isActive
                  ? cat.color === 'red'
                    ? 'bg-red-500 text-black shadow-[0_0_10px_#ff3366]'
                    : cat.color === 'purple'
                    ? 'bg-purple-500 text-black shadow-[0_0_10px_#a855f7]'
                    : cat.color === 'amber'
                    ? 'bg-amber-400 text-black shadow-[0_0_10px_#f59e0b]'
                    : 'bg-cyan-400 text-black shadow-[0_0_10px_#00f0ff]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

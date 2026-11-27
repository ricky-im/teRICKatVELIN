import React, { useMemo } from 'react';
import { useKeepsake } from '../context/KeepsakeContext';

interface PetalItem {
  id: number;
  left: number;
  animationDuration: number;
  delay: number;
  size: number;
  opacity: number;
  rotation: number;
  type: 'bibble-outer' | 'cyan-petal' | 'violet-petal' | 'indigo-petal' | 'emerald-leaf' | 'heart';
}

export const FloatingPetals: React.FC = () => {
  const { floatingPetalsEnabled } = useKeepsake();

  const items = useMemo(() => {
    const list: PetalItem[] = [];
    const count = 26;
    for (let i = 0; i < count; i++) {
      const typeMod = i % 6;
      list.push({
        id: i,
        left: Math.random() * 100,
        animationDuration: 11 + Math.random() * 12,
        delay: Math.random() * 10,
        size: 11 + Math.random() * 14,
        opacity: 0.35 + Math.random() * 0.45,
        rotation: Math.random() * 360,
        type:
          typeMod === 0
            ? 'bibble-outer'
            : typeMod === 1
            ? 'cyan-petal'
            : typeMod === 2
            ? 'violet-petal'
            : typeMod === 3
            ? 'indigo-petal'
            : typeMod === 4
            ? 'emerald-leaf'
            : 'heart',
      });
    }
    return list;
  }, []);

  if (!floatingPetalsEnabled) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {items.map(item => (
        <div
          key={item.id}
          className="absolute -top-10"
          style={{
            left: `${item.left}%`,
            animation: `drift ${item.animationDuration}s linear infinite`,
            animationDelay: `${item.delay}s`,
            opacity: item.opacity,
          }}
        >
          {/* 1. Bibble Tulip Outer Cup Petal Gradient: Ice Cyan -> Sky Blue -> Periwinkle -> Deep Violet */}
          {item.type === 'bibble-outer' ? (
            <div
              className="rounded-full"
              style={{
                width: `${item.size * 1.25}px`,
                height: `${item.size * 0.85}px`,
                background: 'linear-gradient(160deg, #d8f6ff 0%, #59c3ff 36%, #6b5bff 72%, #341669 100%)',
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '75% 28% 35% 65% / 68% 45% 55% 38%',
                boxShadow: '0 0 10px rgba(96, 239, 255, 0.45)',
              }}
            />
          ) : item.type === 'cyan-petal' ? (
            /* 2. Bioluminescent Ice Cyan Petal */
            <div
              className="rounded-full"
              style={{
                width: `${item.size * 1.15}px`,
                height: `${item.size * 0.8}px`,
                background: 'linear-gradient(145deg, #d8f6ff 0%, #60efff 55%, #59c3ff 100%)',
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '60% 40% 60% 40% / 50% 60% 40% 50%',
                boxShadow: '0 0 10px rgba(96, 239, 255, 0.4)',
              }}
            />
          ) : item.type === 'violet-petal' ? (
            /* 3. Bibble Inner Tulip Petal: Lilac -> Orchid Purple -> Deep Violet */
            <div
              className="rounded-full"
              style={{
                width: `${item.size * 1.15}px`,
                height: `${item.size * 0.78}px`,
                background: 'linear-gradient(145deg, #f3e8ff 0%, #a855f7 60%, #2e1065 100%)',
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '50% 50% 42% 42% / 70% 70% 30% 30%',
                boxShadow: '0 0 10px rgba(168, 85, 247, 0.4)',
              }}
            />
          ) : item.type === 'indigo-petal' ? (
            /* 4. Royal Periwinkle-Indigo Petal */
            <div
              className="rounded-full"
              style={{
                width: `${item.size * 1.1}px`,
                height: `${item.size * 0.75}px`,
                background: 'linear-gradient(135deg, #a5f3fc 0%, #818cf8 50%, #6b5bff 100%)',
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '55% 45% 65% 35% / 45% 55% 45% 55%',
                boxShadow: '0 0 10px rgba(107, 91, 255, 0.4)',
              }}
            />
          ) : item.type === 'emerald-leaf' ? (
            /* 5. Bioluminescent Teal-Emerald Stem/Leaf Mote */
            <div
              className="rounded-full"
              style={{
                width: `${item.size * 1.05}px`,
                height: `${item.size * 0.65}px`,
                background: 'linear-gradient(135deg, #5eead4 0%, #14b8a6 65%, #064e3b 100%)',
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '4% 96% 0% 88% / 4% 88% 0% 96%',
                boxShadow: '0 0 8px rgba(45, 212, 191, 0.35)',
              }}
            />
          ) : (
            /* 6. Bioluminescent Violet-Blue Heart */
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="rgba(168, 85, 247, 0.75)"
              style={{
                transform: `rotate(${item.rotation}deg)`,
                filter: 'drop-shadow(0 0 6px rgba(96, 239, 255, 0.5))',
              }}
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
};

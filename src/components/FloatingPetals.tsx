import React, { useMemo } from 'react';
import { useKeepsake } from '../context/KeepsakeContext';

interface PetalItem {
  id: number;
  left: number; // percentage
  animationDuration: number;
  delay: number;
  size: number;
  opacity: number;
  rotation: number;
  type: 'bibble-multitone' | 'turquoise-petal' | 'purple-petal' | 'pink-petal' | 'white-petal' | 'heart';
}

export const FloatingPetals: React.FC = () => {
  const { floatingPetalsEnabled } = useKeepsake();

  const items = useMemo(() => {
    const list: PetalItem[] = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      const typeMod = i % 6;
      list.push({
        id: i,
        left: Math.random() * 100,
        animationDuration: 10 + Math.random() * 12,
        delay: Math.random() * 10,
        size: 11 + Math.random() * 15,
        opacity: 0.35 + Math.random() * 0.45,
        rotation: Math.random() * 360,
        type:
          typeMod === 0
            ? 'bibble-multitone'
            : typeMod === 1
            ? 'turquoise-petal'
            : typeMod === 2
            ? 'purple-petal'
            : typeMod === 3
            ? 'pink-petal'
            : typeMod === 4
            ? 'white-petal'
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
          {/* 1. Multi-tone Bibble Double Tulip Petal: Turquoise/Blue -> Purple -> Hot Pink -> White */}
          {item.type === 'bibble-multitone' ? (
            <div
              className="rounded-full shadow-sm"
              style={{
                width: `${item.size * 1.3}px`,
                height: `${item.size * 0.85}px`,
                background: 'linear-gradient(135deg, #2DD4BF 0%, #38BDF8 25%, #A855F7 55%, #F43F5E 80%, #FFFFFF 100%)',
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%',
                boxShadow: '0 2px 8px rgba(45, 212, 191, 0.3)',
              }}
            />
          ) : item.type === 'turquoise-petal' ? (
            /* 2. Turquoise / Sky Blue Petal */
            <div
              className="bg-gradient-to-tr from-turquoise-400 via-sky-400 to-turquoise-200 rounded-full shadow-xs"
              style={{
                width: `${item.size * 1.2}px`,
                height: `${item.size * 0.8}px`,
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '60% 40% 60% 40% / 50% 60% 40% 50%',
                boxShadow: '0 2px 6px rgba(14, 165, 233, 0.25)',
              }}
            />
          ) : item.type === 'purple-petal' ? (
            /* 3. Purple / Deep Lavender Petal */
            <div
              className="bg-gradient-to-tr from-purple-500 via-lavender-400 to-lavender-200 rounded-full shadow-xs"
              style={{
                width: `${item.size * 1.15}px`,
                height: `${item.size * 0.75}px`,
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '50% 50% 60% 40% / 60% 40% 50% 50%',
                boxShadow: '0 2px 6px rgba(168, 85, 247, 0.25)',
              }}
            />
          ) : item.type === 'pink-petal' ? (
            /* 4. Hot Pink / Blush Petal */
            <div
              className="bg-gradient-to-tr from-hotpink-500 via-hotpink-400 to-blush-200 rounded-full shadow-xs"
              style={{
                width: `${item.size * 1.1}px`,
                height: `${item.size * 0.75}px`,
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '55% 45% 65% 35% / 45% 55% 45% 55%',
                boxShadow: '0 2px 6px rgba(244, 63, 94, 0.25)',
              }}
            />
          ) : item.type === 'white-petal' ? (
            /* 5. Pure White Ruffled Petal Edge with soft turquoise/lavender glow */
            <div
              className="bg-white/95 rounded-full"
              style={{
                width: `${item.size * 1.05}px`,
                height: `${item.size * 0.7}px`,
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%',
                boxShadow: '0 0 10px rgba(255, 255, 255, 0.8), 0 0 4px rgba(45, 212, 191, 0.5)',
              }}
            />
          ) : (
            /* 6. Hot Pink Heart */
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="rgba(244, 63, 94, 0.75)"
              style={{ transform: `rotate(${item.rotation}deg)` }}
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
};

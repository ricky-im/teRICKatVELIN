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
  type: 'heart' | 'bibble-petal' | 'lavender-petal' | 'turquoise-sparkle';
}

export const FloatingPetals: React.FC = () => {
  const { floatingPetalsEnabled } = useKeepsake();

  const items = useMemo(() => {
    const list: PetalItem[] = [];
    const count = 26;
    for (let i = 0; i < count; i++) {
      const typeMod = i % 4;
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
            ? 'heart'
            : typeMod === 1
            ? 'bibble-petal'
            : typeMod === 2
            ? 'lavender-petal'
            : 'turquoise-sparkle',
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
          {item.type === 'heart' ? (
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="rgba(244, 63, 94, 0.75)" // Hot Pink heart
              style={{ transform: `rotate(${item.rotation}deg)` }}
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : item.type === 'bibble-petal' ? (
            /* Signature Bibble Double Tulip Petal: Blend of Turquoise Cyan, Sky Blue, and Hot Pink */
            <div
              className="bg-gradient-to-tr from-turquoise-300 via-sky-300 to-hotpink-400 rounded-full shadow-xs"
              style={{
                width: `${item.size * 1.25}px`,
                height: `${item.size * 0.8}px`,
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%',
              }}
            />
          ) : item.type === 'lavender-petal' ? (
            /* Lavender / Violet Fairy Petal */
            <div
              className="bg-gradient-to-tr from-lavender-400 to-lavender-200 rounded-full shadow-xs"
              style={{
                width: `${item.size * 1.1}px`,
                height: `${item.size * 0.75}px`,
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '50% 50% 60% 40% / 60% 40% 50% 50%',
              }}
            />
          ) : (
            /* Turquoise Fairy Sparkle */
            <span
              className="text-turquoise-400 select-none drop-shadow"
              style={{
                fontSize: `${item.size * 1.2}px`,
                transform: `rotate(${item.rotation}deg)`,
                display: 'inline-block',
              }}
            >
              ✨
            </span>
          )}
        </div>
      ))}
    </div>
  );
};

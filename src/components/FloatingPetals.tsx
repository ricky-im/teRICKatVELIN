import React, { useMemo } from 'react';
import { useKeepsake } from '../context/KeepsakeContext';

interface AmbientMote {
  id: number;
  left: number;
  animationDuration: number;
  delay: number;
  size: number;
  opacity: number;
  rotation: number;
  type: 'champagne-petal' | 'velvet-petal' | 'candle-dust';
}

export const FloatingPetals: React.FC = () => {
  const { floatingPetalsEnabled } = useKeepsake();

  const items = useMemo(() => {
    const list: AmbientMote[] = [];
    const count = 14;
    for (let i = 0; i < count; i++) {
      const mod = i % 3;
      list.push({
        id: i,
        left: 4 + (i * 6.8 + Math.random() * 5) % 92,
        animationDuration: 22 + Math.random() * 16,
        delay: Math.random() * 18,
        size: mod === 2 ? 3 + Math.random() * 3.5 : 8 + Math.random() * 8,
        opacity: mod === 2 ? 0.22 + Math.random() * 0.2 : 0.14 + Math.random() * 0.16,
        rotation: Math.random() * 360,
        type: mod === 0 ? 'champagne-petal' : mod === 1 ? 'velvet-petal' : 'candle-dust',
      });
    }
    return list;
  }, []);

  if (!floatingPetalsEnabled) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {items.map((item) => (
        <div
          key={item.id}
          className="absolute -bottom-8"
          style={{
            left: `${item.left}%`,
            animation: `drift ${item.animationDuration}s linear infinite`,
            animationDelay: `${item.delay}s`,
            opacity: item.opacity,
          }}
        >
          {item.type === 'champagne-petal' ? (
            <div
              style={{
                width: `${item.size * 1.15}px`,
                height: `${item.size * 0.72}px`,
                background:
                  'linear-gradient(150deg, rgba(245, 239, 230, 0.75) 0%, rgba(201, 169, 126, 0.48) 65%, rgba(110, 83, 50, 0.2) 100%)',
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '72% 28% 42% 58% / 64% 44% 56% 36%',
                filter: 'blur(0.4px)',
              }}
            />
          ) : item.type === 'velvet-petal' ? (
            <div
              style={{
                width: `${item.size * 1.1}px`,
                height: `${item.size * 0.74}px`,
                background:
                  'linear-gradient(155deg, rgba(226, 191, 196, 0.65) 0%, rgba(139, 74, 82, 0.5) 70%, rgba(59, 27, 32, 0.25) 100%)',
                transform: `rotate(${item.rotation}deg)`,
                borderRadius: '58% 42% 62% 38% / 54% 62% 38% 46%',
                filter: 'blur(0.4px)',
              }}
            />
          ) : (
            <div
              className="rounded-full"
              style={{
                width: `${item.size}px`,
                height: `${item.size}px`,
                background: 'rgba(223, 197, 160, 0.85)',
                boxShadow: '0 0 10px rgba(201, 169, 126, 0.5)',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};

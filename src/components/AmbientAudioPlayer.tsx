import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { boutiqueAudio } from '../audio/BoutiqueAudioEngine';

export const AmbientAudioPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoUnlocked, setAutoUnlocked] = useState(false);

  useEffect(() => {
    const unsub = boutiqueAudio.subscribe(setIsPlaying);

    // Try immediate autoplay (works if browser allows it)
    boutiqueAudio.start().then((started) => {
      if (started) setAutoUnlocked(true);
    });

    // Browser autoplay policy fallback: gently fade in music on very first user gesture
    const unlockOnGesture = async () => {
      if (autoUnlocked) return;
      const started = await boutiqueAudio.start();
      if (started) {
        setAutoUnlocked(true);
        cleanup();
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };

    window.addEventListener('pointerdown', unlockOnGesture, { once: true });
    window.addEventListener('keydown', unlockOnGesture, { once: true });

    return () => {
      unsub();
      cleanup();
    };
  }, [autoUnlocked]);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setAutoUnlocked(true);
        boutiqueAudio.toggle();
      }}
      title={isPlaying ? 'Pausar música Boutique Lounge' : 'Tocar música ambiente Boutique Lounge'}
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-bold transition-all duration-300 hover:scale-105 active:scale-95 ${
        isPlaying
          ? 'border-[#17B9CC]/55 bg-[#0899AA]/20 text-white shadow-[0_0_18px_rgba(23,185,204,0.25)]'
          : 'border-white/15 bg-white/5 text-white/80 hover:border-[#F98121]/60 hover:text-[#FFD2A8]'
      }`}
    >
      {/* Animated EQ bars */}
      <span className="flex h-3.5 items-end gap-[2px]">
        {[0, 1, 2].map((bar) => (
          <span
            key={bar}
            className={`w-[2px] rounded-full transition-all ${
              isPlaying ? 'bg-[#17B9CC] animate-pulse' : 'bg-[#F98121]/70'
            }`}
            style={{
              height: isPlaying ? `${[55, 100, 75][bar]}%` : '35%',
              animationDelay: `${bar * 150}ms`,
              animationDuration: `${650 + bar * 120}ms`,
            }}
          />
        ))}
      </span>

      <span className="hidden xl:inline">{isPlaying ? 'Som On' : 'Música'}</span>
      {isPlaying ? (
        <Volume2 className="h-3.5 w-3.5 text-[#17B9CC]" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 text-[#F98121]" />
      )}
    </button>
  );
};

import { useCallback, useEffect, useRef, useState } from 'react';
import { weddingAudio } from './audio/weddingAudio';
import { InvitationOverlay } from './components/InvitationOverlay';
import { WeddingWorld } from './scene/WeddingWorld';
import { CHAPTERS, WEDDING_CONFIG } from './types/invitation';

function getInitialGuestName(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  return params.get('guest')?.trim() || '';
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<WeddingWorld | null>(null);

  const [progress, setProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [guestName, setGuestName] = useState<string>(() => getInitialGuestName());
  const [contextLost, setContextLost] = useState(false);

  // Initialize continuous 3D WeddingWorld once
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const world = new WeddingWorld(el, {
      onProgressChange: (p, ch) => {
        setProgress(p);
        setActiveChapter(ch);
        const dholBoost = ch === 0 || ch === 4 ? 0.9 : 0.4;
        weddingAudio.setDholIntensity(dholBoost);
      },
      onJootaSpotClicked: () => {},
      onContextLost: (lost) => setContextLost(lost),
    });

    worldRef.current = world;

    return () => {
      world.dispose();
      worldRef.current = null;
      weddingAudio.dispose();
    };
  }, []);

  // Subtle arrow key navigation between invitation moments
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = Math.min(CHAPTERS.length - 1, activeChapter + 1);
        worldRef.current?.jumpToChapter(next);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = Math.max(0, activeChapter - 1);
        worldRef.current?.jumpToChapter(prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeChapter]);

  // Stop the music as soon as the browser tab is hidden
  useEffect(() => {
    const pause = () => {
      if (!document.hidden) return;
      weddingAudio.stop();
      setMusicPlaying(false);
    };
    document.addEventListener('visibilitychange', pause);
    return () => document.removeEventListener('visibilitychange', pause);
  }, []);

  const handleToggleMusic = useCallback(() => {
    const playing = weddingAudio.toggle();
    setMusicPlaying(playing);
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#1c0509]">
      <div
        ref={mountRef}
        className="fixed inset-0 w-full h-full"
        aria-label="Continuous 3D Wedding Invitation Scene"
      />

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c0509] px-6 text-center">
          <div className="max-w-md rounded-2xl border border-[#e0b458]/30 bg-[#2a0810] p-8">
            <p className="text-xs tracking-[0.25em] uppercase text-[#e0b458] mb-2">
              {WEDDING_CONFIG.dateDisplay}
            </p>
            <h1 className="font-display italic text-4xl text-[#fbf5ea]">
              {WEDDING_CONFIG.brideFirst} &amp; {WEDDING_CONFIG.groomFirst}
            </h1>
            <p className="mt-3 text-sm text-[#c4baa8]">
              Reload the page to reopen the 3D invitation.
            </p>
          </div>
        </div>
      )}

      <InvitationOverlay
        progress={progress}
        activeChapter={activeChapter}
        guestName={guestName}
        musicPlaying={musicPlaying}
        onToggleMusic={handleToggleMusic}
      />
    </main>
  );
}

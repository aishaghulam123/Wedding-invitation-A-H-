import React, { useEffect, useState } from 'react';
import { AtSign, MapPin, MessageCircle, Volume2, VolumeX } from 'lucide-react';
import {
  PROCESSION_EVENTS,
  WEDDING_CONFIG,
  CREDITS,
} from '../types/invitation';

interface InvitationOverlayProps {
  progress: number;
  activeChapter: number;
  guestName: string;
  musicPlaying: boolean;
  onToggleMusic: () => void;
}

function getCountdownParts(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export const InvitationOverlay: React.FC<InvitationOverlayProps> = ({
  progress, activeChapter, guestName, musicPlaying, onToggleMusic,
}) => {
  const [countdown, setCountdown] = useState(() => getCountdownParts(WEDDING_CONFIG.eventIsoStart));

  useEffect(() => {
    const id = window.setInterval(
      () => setCountdown(getCountdownParts(WEDDING_CONFIG.eventIsoStart)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const show = (i: number) =>
    `chapter ${activeChapter === i && (i !== 0 || progress < 0.11) ? 'is-active' : ''}`;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      <button type="button" onClick={onToggleMusic} className="sound pointer-events-auto"
        aria-label={musicPlaying ? 'Mute music' : 'Play music'}>
        {musicPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
      </button>

      <section className={`${show(0)} justify-between`} inert={activeChapter !== 0 || progress >= 0.11}>
        <div className="veil">
          <p className="small">{guestName ? `Dear ${guestName}` : 'Dear family and friends'}</p>
          <h1 className="font-display italic">{WEDDING_CONFIG.brideFirst} &amp; {WEDDING_CONFIG.groomFirst}</h1>
          <p>The Baraat is here.</p>
        </div>
        <div className="discover">Scroll to discover<i aria-hidden="true" /></div>
      </section>

      <section className={`${show(1)} justify-end`} inert={activeChapter !== 1}>
        <div className="panel">
          <p className="small">Bismillah-ir-Rahman-ir-Rahim</p>
          <p>With the blessings of Allah, the families invite you to the Baraat of</p>
          <h2 className="font-display italic">{WEDDING_CONFIG.brideFull} &amp; {WEDDING_CONFIG.groomFull}</h2>
        </div>
      </section>

      <section className={`${show(2)} justify-end`} inert={activeChapter !== 2}>
        <div className="panel">
          <h2 className="font-display italic">{WEDDING_CONFIG.dateDisplay}</h2>
          <p>{WEDDING_CONFIG.timeDisplay}, {WEDDING_CONFIG.venueName}<br />{WEDDING_CONFIG.venueAddress}</p>
          <a className="location pointer-events-auto" href={WEDDING_CONFIG.mapsUrl} target="_blank" rel="noopener noreferrer">
            <MapPin className="w-4 h-4" aria-hidden="true" /> View location
          </a>
        </div>
      </section>

      <section className={`${show(3)} justify-end`} inert={activeChapter !== 3}>
        <div className="panel">
          <h2 className="font-display italic">Counting down to the Baraat</h2>
          <div className="count">
            {Object.entries(countdown).map(([label, value]) => (
              <div key={label}>
                <b className="font-display tabular-nums">{String(value).padStart(2, '0')}</b>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${show(4)} justify-end`} inert={activeChapter !== 4}>
        <div className="panel">
          <h2 className="font-display italic">Order of the evening</h2>
          <ol className="timeline">
            {PROCESSION_EVENTS.map((e, i) => (
              <li key={e.title} style={{ '--d': `${0.3 + i * 0.35}s` } as React.CSSProperties}>
                <time>{e.time}</time>
                <span className="font-display">{e.title}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className={`${show(5)} justify-between`} inert={activeChapter !== 5}>
        <div className="farewell">
          <p className="small">We await you</p>
          <h2 className="font-display italic">{WEDDING_CONFIG.brideFirst} &amp; {WEDDING_CONFIG.groomFirst}</h2>
          <p>Your presence and duas will complete our joy.</p>
          <p className="small">{WEDDING_CONFIG.dateDisplay}</p>
        </div>
        <div className="farewell pointer-events-auto">
          <footer className="credits">
            <span>Invitation designed by</span>
            <strong className="font-display italic">{CREDITS.name}</strong>
            <div>
<a href={CREDITS.whatsapp} target="_blank" rel="noopener noreferrer">                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" /> WhatsApp
              </a>
              <a href={`https://instagram.com/${CREDITS.instagram}`} target="_blank" rel="noopener noreferrer">
                <AtSign className="w-3.5 h-3.5" aria-hidden="true" /> Instagram
              </a>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
};

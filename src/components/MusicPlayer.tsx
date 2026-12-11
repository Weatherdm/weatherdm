'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react';

export interface MusicTrack {
  title: string;
  src: string;
}

export interface MusicPlayerHandle {
  start: () => void;
  stop: () => void;
}

const TRACKS: MusicTrack[] = [
  { title: 'Monday Prod — 16teen', src: './music/monday-prod.m4a' },
  { title: 'Eyes Prod — Tarozan', src: './music/eyes-prod.m4a' },
  { title: 'Snail Prod — Pax', src: './music/snail-prod.m4a' },
  { title: 'Скорая помощь — Вышел покурить', src: './music/skoraya-pomoshch.mp3' },
  { title: "Garcon Maigre — Can't Sleep This Night", src: './music/cant-sleep.m4a' },
  { title: 'INTERWORLD — METAMORPHOSIS 3', src: './music/metamorphosis-3.m4a' },
];

const MusicPlayer = forwardRef<MusicPlayerHandle>(function MusicPlayer(_, ref) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.15);
  const wanted = useRef(false);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    const attempt = audio.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => setPlaying(false));
    }
  }, [volume]);

  const select = useCallback((next: number) => {
    const wrapped = (next + TRACKS.length) % TRACKS.length;
    setIndex(wrapped);
    wanted.current = true;
    setPlaying(true);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = TRACKS[index].src;
    audio.volume = volume;
    if (wanted.current) play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = volume;
  }, [volume]);

  useImperativeHandle(ref, () => ({
    start: () => {
      wanted.current = true;
      setPlaying(true);
      play();
    },
    stop: () => {
      wanted.current = false;
      setPlaying(false);
      audioRef.current?.pause();
    }
  }), [play]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      wanted.current = false;
      setPlaying(false);
      audio.pause();
    } else {
      wanted.current = true;
      setPlaying(true);
      play();
    }
  };

  return (
    <div className="glass mt-5 rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white/45">
          Музыка weatherDM
        </span>
        <span className="text-[0.65rem] text-white/35">громкость {Math.round(volume * 100)}%</span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => select(index - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white"
          aria-label="Предыдущий трек"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={toggle}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[15px] font-bold text-black transition-transform hover:scale-105"
          aria-label={playing ? 'Выключить музыку' : 'Включить музыку'}
        >
          {playing ? '❚❚' : '▶'}
        </button>
        <button
          type="button"
          onClick={() => select(index + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white"
          aria-label="Следующий трек"
        >
          ›
        </button>
        <input
          type="range"
          min="0"
          max="0.6"
          step="0.01"
          value={volume}
          onChange={event => setVolume(Number(event.target.value))}
          className="ml-1 h-1 flex-1 cursor-pointer accent-white"
          aria-label="Громкость музыки"
        />
      </div>

      <div className="mt-3 truncate text-xs font-medium text-white/80">{TRACKS[index].title}</div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {TRACKS.map((track, i) => (
          <button
            key={track.src}
            type="button"
            onClick={() => select(i)}
            className={`rounded-full border px-2.5 py-1 text-[10px] transition-colors ${
              i === index
                ? 'border-white/60 bg-white/15 text-white'
                : 'border-white/10 text-white/40 hover:border-white/30 hover:text-white/70'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <audio ref={audioRef} loop preload="metadata" aria-hidden="true" />
    </div>
  );
});

export default MusicPlayer;

import { useEffect, useRef, useState } from "react";
import { isChristmasSeason } from "@/lib/seasonal";

const TRACKS = [
  { title: "Jingle Bells", src: "/audio/jingle-bells.mp3" },
  { title: "Silent Night", src: "/audio/silent-night.mp3" },
];

/** Plays Christmas songs during the season. Hidden if the audio files are missing. */
export function ChristmasSongs() {
  const [playing, setPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [broken, setBroken] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) void audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }, [playing, trackIndex]);

  if (!isChristmasSeason() || broken) return null;

  const track = TRACKS[trackIndex];
  return (
    <div className="christmas-songs">
      <button
        type="button"
        className="christmas-songs-toggle"
        aria-pressed={playing}
        aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
        onClick={() => setPlaying((value) => !value)}
      >
        {playing ? "❚❚" : "♪"}
      </button>
      <button
        type="button"
        className="christmas-songs-next"
        aria-label="Next song"
        onClick={() => setTrackIndex((index) => (index + 1) % TRACKS.length)}
      >
        {track.title}
      </button>
      <audio
        ref={audioRef}
        src={track.src}
        loop
        preload="none"
        onEnded={() => setTrackIndex((index) => (index + 1) % TRACKS.length)}
        onError={() => setBroken(true)}
      />
    </div>
  );
}

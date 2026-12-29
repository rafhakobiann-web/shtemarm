/**
 * Small, local answer-feedback sounds created with the Web Audio API.
 * No audio files are downloaded and nothing leaves the device.
 * Sound is opt-out in Accessibility settings and never blocks interaction.
 */
import { DISPLAY_PREFERENCES_KEY } from "@/lib/accent";

export type FeedbackSound = "correct" | "wrong" | "complete";

let context: AudioContext | null = null;

export function soundEffectsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const saved = JSON.parse(window.localStorage.getItem(DISPLAY_PREFERENCES_KEY) || "null") as
      | { soundEffects?: unknown }
      | null;
    return saved?.soundEffects !== false;
  } catch {
    return true;
  }
}

function tone(audio: AudioContext, frequency: number, start: number, duration: number, gainValue: number, type: OscillatorType) {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playFeedbackSound(kind: FeedbackSound): void {
  if (!soundEffectsEnabled()) return;
  try {
    if (typeof window === "undefined") return;
    const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    if (!context) context = new AudioCtor();
    if (context.state === "suspended") void context.resume().catch(() => undefined);
    const now = context.currentTime + 0.01;
    if (kind === "correct") {
      tone(context, 659.25, now, 0.12, 0.06, "sine");
      tone(context, 880, now + 0.11, 0.18, 0.06, "sine");
    } else if (kind === "wrong") {
      tone(context, 246.94, now, 0.16, 0.05, "triangle");
      tone(context, 174.61, now + 0.14, 0.22, 0.05, "triangle");
    } else {
      tone(context, 523.25, now, 0.12, 0.055, "sine");
      tone(context, 659.25, now + 0.11, 0.12, 0.055, "sine");
      tone(context, 783.99, now + 0.22, 0.24, 0.06, "sine");
    }
  } catch {
    /* Audio is a small enhancement; ignore blocked or unsupported audio. */
  }
}

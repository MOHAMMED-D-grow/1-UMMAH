/**
 * Lightweight global coordinator ensuring only one audio stream plays at a time
 * across 1 UMMAH (Opening Basmala, Quran recitation, Adhaan player, Duas audio).
 */
type StopCallback = () => void;

let activeOwner: string | null = null;
let activeStop: StopCallback | null = null;

export function claimAudioPlayback(owner: string, stopFn: StopCallback): void {
  if (activeOwner && activeOwner !== owner && activeStop) {
    const prevStop = activeStop;
    activeOwner = null;
    activeStop = null;
    try {
      prevStop();
    } catch {
      // Ignore cleanup failures from previous audio element
    }
  }
  activeOwner = owner;
  activeStop = stopFn;
}

export function releaseAudioPlayback(owner: string): void {
  if (activeOwner === owner) {
    activeOwner = null;
    activeStop = null;
  }
}

export function stopAllAudio(): void {
  if (activeStop) {
    const prevStop = activeStop;
    activeOwner = null;
    activeStop = null;
    try {
      prevStop();
    } catch {
      // Ignore cleanup failures
    }
  }
}

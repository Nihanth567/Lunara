/** The sky for today. It resets when the question night rolls. The otters do not change. */

export const MOODS = ['clear', 'clouds', 'rain', 'storm', 'starry'] as const;

export type Mood = (typeof MOODS)[number];

export const MOOD_LABELS: Record<Mood, string> = {
  clear: 'Clear sky',
  clouds: 'Soft clouds',
  rain: 'Rain',
  storm: 'Storm',
  starry: 'Starry',
};

export interface StoredMood {
  mood: Mood;
  night: string;
  note: string;
}

export function activeMood(stored: StoredMood | null, currentNight: string): StoredMood | null {
  if (!stored || stored.night !== currentNight) return null;
  if (!MOODS.includes(stored.mood)) return null;
  return stored;
}

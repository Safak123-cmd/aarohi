
export type MoodType = 
  | 'happy' | 'excited' | 'relaxed' | 'confident' | 'hopeful'
  | 'tired' | 'bored' | 'frustrated' | 'anxious' | 'sad'
  | 'angry' | 'lonely' | 'guilty' | 'embarrassed' | 'jealous'
  | 'heartbroken' | 'awkward' | 'shy' | 'broken' | 'neutral' | 'cry';

export interface UserDetails {
  name?: string;
  email?: string; // Added Email
  age?: string;
  gender?: string;
  country?: string;
  dob?: string;
  mobile?: string;
  favColor?: string;
  favFood?: string;
  favDay?: string;
  favCelebrity?: string;
  favTvShow?: string;
  hobby?: string;
  pronouns?: string;
  onboarded?: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  videoUrl?: string; // URL for the 5-second video
  memeUrl?: string; // URL for the meme image
  bigEmoji?: string; // A single emoji to be displayed very large
}

export interface MoodEntry {
  day: string;
  score: number; // 1-10 scale mapped from mood
  mood: MoodType;
}

export interface AIResponseSchema {
  text: string;
  detectedMood: MoodType;
  collectedData?: Partial<UserDetails>;
  suggestedAction: 'none' | 'meme' | 'game' | 'emergency' | 'breathing';
  videoVibe?: 'nature' | 'rain' | 'city' | 'abstract' | 'funny' | 'none';
  visualTheme?: 'anime_grass' | 'sunset_dream' | 'rainy_window' | 'galaxy' | 'cozy_room' | 'dark_forest' | 'neon_city' | 'default';
  memeId?: 'leo_cheers' | 'drake_yes' | 'success_kid' | 'cat_yell' | 'side_eye' | 'roll_safe' | 'harold_pain' | 'doge' | 'none';
  bigEmoji?: string; // Single emoji string (e.g. "🤡")
}

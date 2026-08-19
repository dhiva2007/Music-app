export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  coverGradient: string;
  coverIcon?: string;
  audioUrl?: string;
  isProcedural?: boolean;
  proceduralType?: 'lofi' | 'synthwave' | 'ambient' | 'chillhop' | 'groove' | 'meditation';
  fileBlob?: Blob;
  genre: string;
  year: number;
  liked?: boolean;
  lyrics?: string[];
}

export type RepeatMode = 'off' | 'all' | 'one';
export type VisualizerMode = 'bars' | 'wave' | 'circle' | 'particles';

export interface EqualizerPreset {
  name: string;
  bass: number;     // lowshelf gain in dB (-12 to +12)
  lowMid: number;   // peaking gain in dB
  mid: number;      // peaking gain in dB
  highMid: number;  // peaking gain in dB
  treble: number;   // highshelf gain in dB
}

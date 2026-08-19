import { Track, EqualizerPreset } from '../types';

export const DEFAULT_TRACKS: Track[] = [
  {
    id: 'track-1',
    title: 'Midnight Chillout',
    artist: 'Lofi Horizons',
    album: 'Cozy Rain Cafe',
    duration: 195,
    genre: 'Lo-Fi Chill',
    year: 2025,
    isProcedural: true,
    proceduralType: 'lofi',
    coverGradient: 'from-amber-700 via-purple-900 to-indigo-950',
    coverIcon: 'Coffee',
    liked: true,
    lyrics: [
      "Soft neon reflections on a wet asphalt street",
      "Sip the warm matcha, sink deep into the seat",
      "Pages turn slowly as the vinyl spins round",
      "Finding tranquility in the gentle lo-fi sound",
      "Rain against the windowpane, rhythmic and slow",
      "Watching the night city's calm golden glow"
    ]
  },
  {
    id: 'track-2',
    title: 'Neon Cyber Drive',
    artist: 'Vector Wave 84',
    album: 'Outrun Highway',
    duration: 210,
    genre: 'Synthwave',
    year: 2024,
    isProcedural: true,
    proceduralType: 'synthwave',
    coverGradient: 'from-pink-600 via-fuchsia-900 to-cyan-950',
    coverIcon: 'Zap',
    liked: false,
    lyrics: [
      "Cruising past midnight under magenta skies",
      "Digital grids glowing right before our eyes",
      "Analog synthesizers humming through the wire",
      "Speeding through the boulevard with endless desire",
      "Retro electric pulse, the countdown has begun",
      "Chasing the sunset till we meet the morning sun"
    ]
  },
  {
    id: 'track-3',
    title: 'Starlight Reverie',
    artist: 'Aura Bloom',
    album: 'Celestial Harmonies',
    duration: 240,
    genre: 'Ambient',
    year: 2025,
    isProcedural: true,
    proceduralType: 'ambient',
    coverGradient: 'from-teal-600 via-sky-900 to-slate-950',
    coverIcon: 'Sparkles',
    liked: true,
    lyrics: [
      "Floating through orbits of deep cosmic blue",
      "Gentle harmonics vibrating clear and true",
      "Constellations whispering tales of ancient light",
      "Drifting in peaceful serenity tonight",
      "Weightless and timeless as nebulae unfold",
      "Resting your spirit in a sanctuary of gold"
    ]
  },
  {
    id: 'track-4',
    title: 'Tokyo Rain Lofi',
    artist: 'Shibuya Beats',
    album: 'Late Night Transit',
    duration: 180,
    genre: 'Chillhop',
    year: 2025,
    isProcedural: true,
    proceduralType: 'chillhop',
    coverGradient: 'from-indigo-600 via-slate-800 to-stone-900',
    coverIcon: 'CloudRain',
    liked: false,
    lyrics: [
      "Vending machines humming in a quiet side street",
      "Subway car rocking to a mellow jazz beat",
      "Umbrella dripping with late evening showers",
      "Unwinding quietly in the midnight hours",
      "Distant train signals ring soft through the air",
      "Let go of your worries, breathe free without a care"
    ]
  },
  {
    id: 'track-5',
    title: 'Sunset Groove',
    artist: 'Velvet Funk Club',
    album: 'Golden Hour Disco',
    duration: 200,
    genre: 'Nu-Disco',
    year: 2024,
    isProcedural: true,
    proceduralType: 'groove',
    coverGradient: 'from-orange-500 via-rose-800 to-purple-950',
    coverIcon: 'Disc',
    liked: true,
    lyrics: [
      "Golden hour shimmer on the ocean breeze",
      "Bassline keeps rolling with effortless ease",
      "Clap your hands together, let the rhythm flow",
      "Step on the dancefloor under the amber glow",
      "Good vibrations rising, feel the weekend groove",
      "Nothing to hold you back, just let your body move"
    ]
  },
  {
    id: 'track-6',
    title: 'Deep Meditation 432Hz',
    artist: 'Zen Sanctuary',
    album: 'Inner Peace',
    duration: 300,
    genre: 'Meditation',
    year: 2025,
    isProcedural: true,
    proceduralType: 'meditation',
    coverGradient: 'from-emerald-700 via-teal-900 to-neutral-950',
    coverIcon: 'Flame',
    liked: false,
    lyrics: [
      "Inhale deeply, center your core",
      "Release all the tension you carried before",
      "A peaceful stillness spreading warm and wide",
      "Harmonizing spirit and calm from deep inside",
      "Every slow breath brings tranquility anew",
      "Grounded in harmony, balanced and true"
    ]
  }
];

export const EQUALIZER_PRESETS: EqualizerPreset[] = [
  { name: 'Flat', bass: 0, lowMid: 0, mid: 0, highMid: 0, treble: 0 },
  { name: 'Bass Boost', bass: 7, lowMid: 4, mid: 0, highMid: -1, treble: 1 },
  { name: 'Vocal Boost', bass: -2, lowMid: 1, mid: 5, highMid: 4, treble: 2 },
  { name: 'Electronic', bass: 6, lowMid: 2, mid: -1, highMid: 3, treble: 5 },
  { name: 'Acoustic / Warm', bass: 3, lowMid: 4, mid: 2, highMid: 1, treble: -2 },
  { name: 'Treble Boost', bass: -3, lowMid: -1, mid: 1, highMid: 4, treble: 7 },
  { name: 'Rock', bass: 5, lowMid: 3, mid: -2, highMid: 3, treble: 6 },
];

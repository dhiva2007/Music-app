import React, { useState } from 'react';
import { Track, VisualizerMode } from '../types';
import { Visualizer } from './Visualizer';
import { Disc, FileText, Activity, Radio, Sparkles } from 'lucide-react';

interface NowPlayingCardProps {
  track: Track | null;
  isPlaying: boolean;
  currentTime: number;
}

export const NowPlayingCard: React.FC<NowPlayingCardProps> = ({
  track,
  isPlaying,
  currentTime,
}) => {
  const [viewMode, setViewMode] = useState<'visualizer' | 'lyrics'>('visualizer');
  const [visualizerMode, setVisualizerMode] = useState<VisualizerMode>('bars');

  if (!track) {
    return (
      <div className="w-full h-80 rounded-2xl bg-neutral-900/60 border border-white/10 flex flex-col items-center justify-center text-neutral-500 space-y-3">
        <Disc className="w-16 h-16 opacity-30 text-purple-400" />
        <p className="text-sm">Select a track to start playing</p>
      </div>
    );
  }

  // Find active lyric line based on progress
  const lyricIndex = track.lyrics && track.lyrics.length > 0
    ? Math.min(
        track.lyrics.length - 1,
        Math.floor((currentTime / Math.max(1, track.duration)) * track.lyrics.length)
      )
    : 0;

  return (
    <div
      id="now-playing-card"
      className="relative w-full rounded-2xl bg-gradient-to-b from-neutral-900/90 to-neutral-950 border border-white/10 p-5 sm:p-6 shadow-2xl overflow-hidden flex flex-col justify-between space-y-5"
    >
      {/* Background ambient glow matching current track gradient */}
      <div
        className={`absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-20 bg-gradient-to-br ${track.coverGradient} pointer-events-none`}
      />

      {/* Top Bar: View toggles & Visualizer modes */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center space-x-1.5 bg-neutral-950/70 p-1 rounded-xl border border-white/5">
          <button
            id="view-visualizer-btn"
            onClick={() => setViewMode('visualizer')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-medium transition ${
              viewMode === 'visualizer'
                ? 'bg-purple-600/40 text-purple-200 border border-purple-500/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Visualizer</span>
          </button>
          <button
            id="view-lyrics-btn"
            onClick={() => setViewMode('lyrics')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-medium transition ${
              viewMode === 'lyrics'
                ? 'bg-purple-600/40 text-purple-200 border border-purple-500/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Lyrics & Mood</span>
          </button>
        </div>

        {viewMode === 'visualizer' && (
          <div className="flex items-center space-x-1 bg-neutral-950/70 p-1 rounded-xl border border-white/5">
            {(['bars', 'wave', 'circle', 'particles'] as VisualizerMode[]).map((vMode) => (
              <button
                key={vMode}
                id={`visualizer-mode-${vMode}`}
                onClick={() => setVisualizerMode(vMode)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono capitalize transition ${
                  visualizerMode === vMode
                    ? 'bg-pink-500/20 text-pink-300 font-semibold'
                    : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                {vMode}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Center Display */}
      <div className="relative z-10 my-auto py-2">
        {viewMode === 'visualizer' ? (
          <div className="flex flex-col items-center space-y-4">
            {/* Spinning Vinyl & Cover Disc */}
            <div className="relative flex items-center justify-center">
              <div
                className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-neutral-950 border-4 border-neutral-800 shadow-2xl p-2.5 flex items-center justify-center transition-all ${
                  isPlaying ? 'animate-[spin_8s_linear_infinite]' : ''
                }`}
              >
                {/* Vinyl Grooves texture */}
                <div className="w-full h-full rounded-full border-2 border-neutral-700/40 flex items-center justify-center p-3 relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-neutral-800 via-neutral-950 to-black">
                  <div
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br ${track.coverGradient} flex items-center justify-center shadow-lg border-2 border-white/20`}
                  >
                    <div className="w-4 h-4 rounded-full bg-neutral-950 border border-white/40 shadow-inner" />
                  </div>
                </div>
              </div>

              {/* Tonearm indicator */}
              <div
                className={`absolute top-0 right-1 sm:right-6 w-12 sm:w-16 h-24 pointer-events-none transition-transform duration-700 origin-top-right ${
                  isPlaying ? 'rotate-12' : '-rotate-12 opacity-60'
                }`}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-400 absolute right-0 top-0 shadow" />
                <div className="w-0.5 h-16 bg-neutral-400 absolute right-1 top-2 rotate-12" />
                <div className="w-3 h-4 bg-neutral-300 rounded-sm absolute left-1 bottom-4 shadow" />
              </div>
            </div>

            {/* Live Visualizer */}
            <div className="w-full mt-2">
              <Visualizer isPlaying={isPlaying} mode={visualizerMode} />
            </div>
          </div>
        ) : (
          /* Lyrics & Mood Quotes View */
          <div className="h-64 sm:h-72 overflow-y-auto px-4 py-2 space-y-4 text-center scrollbar-none flex flex-col justify-center">
            {track.lyrics && track.lyrics.length > 0 ? (
              track.lyrics.map((line, idx) => {
                const isActive = idx === lyricIndex;
                return (
                  <p
                    key={idx}
                    className={`transition-all duration-300 ${
                      isActive
                        ? 'text-lg sm:text-xl font-bold text-white scale-105 drop-shadow-[0_0_12px_rgba(236,72,153,0.6)]'
                        : 'text-sm sm:text-base text-neutral-500 hover:text-neutral-400 font-medium'
                    }`}
                  >
                    {line}
                  </p>
                );
              })
            ) : (
              <div className="text-neutral-500 italic text-sm">
                No synchronized lyrics for this track. Enjoy the music!
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Track Meta */}
      <div className="relative z-10 pt-2 border-t border-white/10 flex items-center justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center space-x-2">
            <h2 className="text-base sm:text-lg font-bold text-white truncate">{track.title}</h2>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 border border-white/10">
              {track.genre}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 truncate">
            {track.artist} <span className="opacity-40">•</span> {track.album} ({track.year})
          </p>
        </div>

        <div className="flex items-center space-x-2 pl-3">
          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-neutral-300">
            <Radio className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
            <span className="font-mono text-[11px]">
              {track.isProcedural ? '44.1kHz • 320k' : 'Stereo Audio'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

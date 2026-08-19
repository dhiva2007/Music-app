import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Repeat1,
  Shuffle,
  Volume2,
  VolumeX,
  Volume1,
  Sliders,
  Moon,
  Gauge
} from 'lucide-react';
import { RepeatMode, Track } from '../types';

interface PlayerControlsProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  repeatMode: RepeatMode;
  isShuffle: boolean;
  playbackRate: number;
  sleepTimerRemaining: number | null;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onToggleRepeat: () => void;
  onToggleShuffle: () => void;
  onPlaybackRateChange: (rate: number) => void;
  onOpenEqualizer: () => void;
  onOpenSleepTimer: () => void;
}

export const PlayerControls: React.FC<PlayerControlsProps> = ({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  repeatMode,
  isShuffle,
  playbackRate,
  sleepTimerRemaining,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleRepeat,
  onToggleShuffle,
  onPlaybackRateChange,
  onOpenEqualizer,
  onOpenSleepTimer,
}) => {
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekValue, setSeekValue] = useState(0);

  const speedOptions = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

  const formatTime = (sec: number) => {
    if (isNaN(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const currentDisplayTime = isSeeking ? seekValue : currentTime;
  const progressPercent = duration > 0 ? (currentDisplayTime / duration) * 100 : 0;

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSeekValue(parseFloat(e.target.value));
  };

  const handleSeekStart = () => {
    setIsSeeking(true);
    setSeekValue(currentTime);
  };

  const handleSeekEnd = () => {
    setIsSeeking(false);
    onSeek(seekValue);
  };

  return (
    <div
      id="player-controls-container"
      className="w-full bg-neutral-900/95 backdrop-blur-md border border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4"
    >
      {/* Timeline Scrubber */}
      <div className="space-y-1.5">
        <div className="relative group">
          <input
            id="timeline-slider"
            type="range"
            min="0"
            max={duration || 100}
            step="0.5"
            value={currentDisplayTime}
            onMouseDown={handleSeekStart}
            onTouchStart={handleSeekStart}
            onChange={handleSeekChange}
            onMouseUp={handleSeekEnd}
            onTouchEnd={handleSeekEnd}
            disabled={!currentTrack}
            aria-label="Track progress slider"
            className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-purple-500 hover:h-2.5 transition-all focus:outline-none disabled:opacity-50"
            style={{
              background: `linear-gradient(to right, #ec4899 0%, #a855f7 ${progressPercent}%, #262626 ${progressPercent}%, #262626 100%)`
            }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 px-0.5">
          <span>{formatTime(currentDisplayTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Main Buttons Row */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Left: Shuffle, Repeat, Speed */}
        <div className="flex items-center space-x-2">
          {/* Shuffle */}
          <button
            id="shuffle-toggle-btn"
            onClick={onToggleShuffle}
            className={`p-2 rounded-lg text-xs font-medium transition ${
              isShuffle
                ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
            title={`Shuffle: ${isShuffle ? 'On' : 'Off'}`}
          >
            <Shuffle className="w-4 h-4" />
          </button>

          {/* Repeat */}
          <button
            id="repeat-toggle-btn"
            onClick={onToggleRepeat}
            className={`p-2 rounded-lg text-xs font-medium transition ${
              repeatMode !== 'off'
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
            title={`Repeat: ${repeatMode}`}
          >
            {repeatMode === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
          </button>

          {/* Playback Speed */}
          <div className="relative">
            <button
              id="speed-dropdown-btn"
              onClick={() => setShowSpeedMenu(!showSpeedMenu)}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-mono bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition"
              title="Playback Speed"
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>{playbackRate}x</span>
            </button>

            {showSpeedMenu && (
              <div
                id="speed-options-menu"
                className="absolute bottom-full mb-2 left-0 z-30 bg-neutral-800 border border-white/10 rounded-xl p-1 shadow-xl flex flex-col space-y-1 min-w-[70px]"
              >
                {speedOptions.map((rate) => (
                  <button
                    key={rate}
                    id={`speed-opt-${rate}`}
                    onClick={() => {
                      onPlaybackRateChange(rate);
                      setShowSpeedMenu(false);
                    }}
                    className={`px-2 py-1 text-xs font-mono rounded text-left transition ${
                      playbackRate === rate
                        ? 'bg-purple-600 text-white font-bold'
                        : 'text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Prev, Play/Pause, Next */}
        <div className="flex items-center space-x-4">
          <button
            id="prev-track-btn"
            onClick={onPrev}
            disabled={!currentTrack}
            className="p-2.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/10 active:scale-95 transition disabled:opacity-40"
            title="Previous Track"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          <button
            id="main-play-pause-btn"
            onClick={onTogglePlay}
            disabled={!currentTrack}
            className="p-3.5 sm:p-4 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-purple-600/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-white" />
            ) : (
              <Play className="w-6 h-6 fill-white translate-x-0.5" />
            )}
          </button>

          <button
            id="next-track-btn"
            onClick={onNext}
            disabled={!currentTrack}
            className="p-2.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/10 active:scale-95 transition disabled:opacity-40"
            title="Next Track"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Right: Volume & Sound Tools */}
        <div className="flex items-center space-x-3">
          {/* Volume Slider */}
          <div className="flex items-center space-x-2">
            <button
              id="volume-mute-btn"
              onClick={onToggleMute}
              className="p-1.5 text-neutral-400 hover:text-white transition"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-red-400" />
              ) : volume < 0.5 ? (
                <Volume1 className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              id="volume-slider"
              type="range"
              min="0"
              max="1"
              step="0.02"
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              aria-label="Volume Slider"
              className="w-16 sm:w-20 h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-pink-500 focus:outline-none"
            />
          </div>

          {/* Equalizer Modal Trigger */}
          <button
            id="open-equalizer-btn"
            onClick={onOpenEqualizer}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 transition"
            title="Equalizer & Sound Effects"
          >
            <Sliders className="w-4 h-4" />
          </button>

          {/* Sleep Timer Modal Trigger */}
          <button
            id="open-sleep-timer-btn"
            onClick={onOpenSleepTimer}
            className={`p-2 rounded-lg transition ${
              sleepTimerRemaining !== null
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 animate-pulse'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
            title="Sleep Timer"
          >
            <Moon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

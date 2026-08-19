/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Track, RepeatMode, EqualizerPreset } from './types';
import { DEFAULT_TRACKS, EQUALIZER_PRESETS } from './data/defaultTracks';
import { audioEngine } from './utils/audioEngine';
import { NowPlayingCard } from './components/NowPlayingCard';
import { PlayerControls } from './components/PlayerControls';
import { PlaylistView } from './components/PlaylistView';
import { EqualizerModal } from './components/EqualizerModal';
import { SleepTimerModal } from './components/SleepTimerModal';
import { UploadModal } from './components/UploadModal';
import { Music, Radio, Sparkles, Disc3, Headphones, Github } from 'lucide-react';

export default function App() {
  const [tracks, setTracks] = useState<Track[]>(() => {
    const saved = localStorage.getItem('vibe_music_tracks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Merge with default tracks to ensure procedurals are present
          const proceduralDefaults = DEFAULT_TRACKS.filter((dt) => !parsed.some((p: Track) => p.id === dt.id));
          return [...parsed, ...proceduralDefaults];
        }
      } catch (e) {
        console.error('Failed to parse saved tracks:', e);
      }
    }
    return DEFAULT_TRACKS;
  });

  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(DEFAULT_TRACKS[0]?.duration || 180);
  const [volume, setVolume] = useState<number>(0.85);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [currentEq, setCurrentEq] = useState<EqualizerPreset>(EQUALIZER_PRESETS[0]);

  // Modals
  const [isEqOpen, setIsEqOpen] = useState<boolean>(false);
  const [isSleepOpen, setIsSleepOpen] = useState<boolean>(false);
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [sleepTimerSeconds, setSleepTimerSeconds] = useState<number | null>(null);

  const currentTrack = tracks[currentTrackIndex] || null;

  // Persist tracks when modified (excluding blob URLs for local files)
  useEffect(() => {
    const serializableTracks = tracks.map((t) => ({
      ...t,
      audioUrl: t.fileBlob ? undefined : t.audioUrl, // Don't persist revoked blob URLs
    }));
    try {
      localStorage.setItem('vibe_music_tracks', JSON.stringify(serializableTracks));
    } catch (e) {
      console.warn('Storage quota exceeded:', e);
    }
  }, [tracks]);

  // Handle next track logic
  const handleNext = useCallback(() => {
    if (tracks.length === 0) return;

    if (repeatMode === 'one' && currentTrack) {
      audioEngine.playTrack(currentTrack, 0);
      setIsPlaying(true);
      return;
    }

    let nextIndex: number;
    if (isShuffle) {
      const remainingIndices = tracks
        .map((_, i) => i)
        .filter((i) => i !== currentTrackIndex);
      if (remainingIndices.length > 0) {
        nextIndex = remainingIndices[Math.floor(Math.random() * remainingIndices.length)];
      } else {
        nextIndex = (currentTrackIndex + 1) % tracks.length;
      }
    } else {
      if (currentTrackIndex < tracks.length - 1) {
        nextIndex = currentTrackIndex + 1;
      } else if (repeatMode === 'all') {
        nextIndex = 0;
      } else {
        setIsPlaying(false);
        audioEngine.stop();
        return;
      }
    }

    setCurrentTrackIndex(nextIndex);
    const nextTrack = tracks[nextIndex];
    if (nextTrack) {
      setDuration(nextTrack.duration);
      setCurrentTime(0);
      audioEngine.playTrack(nextTrack, 0);
      setIsPlaying(true);
    }
  }, [tracks, currentTrackIndex, repeatMode, isShuffle, currentTrack]);

  const handlePrev = useCallback(() => {
    if (tracks.length === 0) return;
    if (currentTime > 4 && currentTrack) {
      audioEngine.seek(0, currentTrack);
      setCurrentTime(0);
      return;
    }

    const prevIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    setCurrentTrackIndex(prevIndex);
    const prevTrack = tracks[prevIndex];
    if (prevTrack) {
      setDuration(prevTrack.duration);
      setCurrentTime(0);
      audioEngine.playTrack(prevTrack, 0);
      setIsPlaying(true);
    }
  }, [tracks, currentTrackIndex, currentTime, currentTrack]);

  // Setup audio engine callbacks
  useEffect(() => {
    audioEngine.setCallbacks(
      (curr, dur) => {
        setCurrentTime(curr);
        if (dur && !isNaN(dur) && dur > 0) {
          setDuration(dur);
        }
      },
      () => {
        handleNext();
      }
    );
  }, [handleNext]);

  // Play / Pause Toggle
  const handleTogglePlay = () => {
    if (!currentTrack) return;

    if (isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      audioEngine.resume(currentTrack);
      setIsPlaying(true);
    }
  };

  // Select Track from playlist
  const handleSelectTrack = (track: Track) => {
    const index = tracks.findIndex((t) => t.id === track.id);
    if (index !== -1) {
      setCurrentTrackIndex(index);
      setDuration(track.duration);
      setCurrentTime(0);
      audioEngine.playTrack(track, 0);
      setIsPlaying(true);
    }
  };

  // Like track toggle
  const handleToggleLike = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, liked: !t.liked } : t))
    );
  };

  // Delete custom track
  const handleDeleteTrack = (trackId: string) => {
    const deletingIndex = tracks.findIndex((t) => t.id === trackId);
    if (deletingIndex === -1) return;

    const newTracks = tracks.filter((t) => t.id !== trackId);
    setTracks(newTracks);

    if (currentTrackIndex === deletingIndex) {
      if (newTracks.length > 0) {
        const nextIdx = Math.min(deletingIndex, newTracks.length - 1);
        setCurrentTrackIndex(nextIdx);
        if (isPlaying) {
          audioEngine.playTrack(newTracks[nextIdx], 0);
        }
      } else {
        audioEngine.stop();
        setIsPlaying(false);
      }
    } else if (currentTrackIndex > deletingIndex) {
      setCurrentTrackIndex(currentTrackIndex - 1);
    }
  };

  // Add custom track
  const handleAddTrack = (newTrack: Track) => {
    setTracks((prev) => [newTrack, ...prev]);
    setCurrentTrackIndex(0);
    setDuration(newTrack.duration);
    setCurrentTime(0);
    audioEngine.playTrack(newTrack, 0);
    setIsPlaying(true);
  };

  // Volume
  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (isMuted && newVol > 0) setIsMuted(false);
    audioEngine.setVolume(newVol);
  };

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    audioEngine.setMute(nextMute);
  };

  // Playback Rate
  const handlePlaybackRateChange = (rate: number) => {
    setPlaybackRate(rate);
    audioEngine.setPlaybackRate(rate);
  };

  // Equalizer
  const handlePresetChange = (preset: EqualizerPreset) => {
    setCurrentEq(preset);
    audioEngine.applyEqualizer(preset);
  };

  // Seek
  const handleSeek = (seconds: number) => {
    if (!currentTrack) return;
    setCurrentTime(seconds);
    audioEngine.seek(seconds, currentTrack);
  };

  // Repeat & Shuffle
  const handleToggleRepeat = () => {
    setRepeatMode((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  };

  const handleToggleShuffle = () => {
    setIsShuffle((prev) => !prev);
  };

  // Sleep Timer countdown
  useEffect(() => {
    if (sleepTimerSeconds === null) return;

    const interval = setInterval(() => {
      setSleepTimerSeconds((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          audioEngine.pause();
          setIsPlaying(false);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [sleepTimerSeconds]);

  const handleSetSleepTimer = (minutes: number | null) => {
    if (minutes === null) {
      setSleepTimerSeconds(null);
    } else {
      setSleepTimerSeconds(minutes * 60);
    }
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-purple-500 selection:text-white">
      {/* Top Header */}
      <header
        id="app-header"
        className="w-full border-b border-white/10 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-6 py-3.5"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 via-purple-600 to-indigo-500 p-0.5 shadow-lg shadow-purple-600/20 flex items-center justify-center">
              <div className="w-full h-full bg-neutral-950 rounded-[10px] flex items-center justify-center">
                <Disc3 className="w-5 h-5 text-pink-400 animate-[spin_6s_linear_infinite]" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
                  Music Player
                </h1>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20">
                  Hi-Fi Synth
                </span>
              </div>
              <p className="text-xs text-neutral-400">Stream, visualize & craft your soundscape</p>
            </div>
          </div>

          {/* Quick status badge */}
          <div className="flex items-center space-x-3">
            {currentTrack && (
              <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                <Headphones className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-neutral-300 font-medium truncate max-w-[150px]">
                  {currentTrack.title}
                </span>
                <span className="text-neutral-500">•</span>
                <span className="text-pink-400 font-mono text-[11px]">{currentTrack.genre}</span>
              </div>
            )}

            <button
              id="header-add-audio-btn"
              onClick={() => setIsUploadOpen(true)}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-95 text-white text-xs font-semibold shadow-md shadow-purple-600/20 transition"
            >
              <Music className="w-3.5 h-3.5" />
              <span>Import Music</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">
          {/* Left Column: Visualizer & Now Playing Display */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            <NowPlayingCard
              track={currentTrack}
              isPlaying={isPlaying}
              currentTime={currentTime}
            />
          </div>

          {/* Right Column: Playlist & Library View */}
          <div className="lg:col-span-7 bg-neutral-900/40 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-md shadow-xl flex flex-col min-h-[460px]">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center space-x-2">
                  <span>Music Library</span>
                  <span className="text-xs font-mono font-normal text-neutral-400">
                    ({tracks.length} tracks)
                  </span>
                </h2>
                <p className="text-xs text-neutral-400">
                  Built-in synthesized audio tracks & imported media
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-neutral-400 font-mono">Web Audio Engine</span>
              </div>
            </div>

            <PlaylistView
              tracks={tracks}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              onSelectTrack={handleSelectTrack}
              onTogglePlay={handleTogglePlay}
              onToggleLike={handleToggleLike}
              onDeleteTrack={handleDeleteTrack}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          </div>
        </div>

        {/* Bottom Persistent Control Station */}
        <div className="sticky bottom-4 z-30 w-full">
          <PlayerControls
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            volume={volume}
            isMuted={isMuted}
            repeatMode={repeatMode}
            isShuffle={isShuffle}
            playbackRate={playbackRate}
            sleepTimerRemaining={sleepTimerSeconds}
            onTogglePlay={handleTogglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onSeek={handleSeek}
            onVolumeChange={handleVolumeChange}
            onToggleMute={handleToggleMute}
            onToggleRepeat={handleToggleRepeat}
            onToggleShuffle={handleToggleShuffle}
            onPlaybackRateChange={handlePlaybackRateChange}
            onOpenEqualizer={() => setIsEqOpen(true)}
            onOpenSleepTimer={() => setIsSleepOpen(true)}
          />
        </div>
      </div>

      {/* Modals */}
      <EqualizerModal
        isOpen={isEqOpen}
        onClose={() => setIsEqOpen(false)}
        currentPreset={currentEq}
        onPresetChange={handlePresetChange}
      />

      <SleepTimerModal
        isOpen={isSleepOpen}
        onClose={() => setIsSleepOpen(false)}
        remainingSeconds={sleepTimerSeconds}
        onSetTimer={handleSetSleepTimer}
      />

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddTrack={handleAddTrack}
      />
    </main>
  );
}

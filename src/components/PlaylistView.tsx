import React, { useState } from 'react';
import { Play, Pause, Heart, Search, Trash2, Music2, Sparkles, Disc, Flame, CloudRain, Zap, Coffee } from 'lucide-react';
import { Track } from '../types';

interface PlaylistViewProps {
  tracks: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  onSelectTrack: (track: Track) => void;
  onTogglePlay: () => void;
  onToggleLike: (trackId: string) => void;
  onDeleteTrack: (trackId: string) => void;
  onOpenUpload: () => void;
}

export const PlaylistView: React.FC<PlaylistViewProps> = ({
  tracks,
  currentTrack,
  isPlaying,
  onSelectTrack,
  onTogglePlay,
  onToggleLike,
  onDeleteTrack,
  onOpenUpload,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');

  const uniqueGenres: string[] = Array.from(new Set(tracks.map((t) => t.genre)));
  const genres: string[] = ['All', 'Favorites', ...uniqueGenres];

  const filteredTracks = tracks.filter((track) => {
    const matchesSearch =
      track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.album.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedGenre === 'All') return true;
    if (selectedGenre === 'Favorites') return !!track.liked;
    return track.genre === selectedGenre;
  });

  const renderIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Coffee': return <Coffee className="w-4 h-4 text-amber-200" />;
      case 'Zap': return <Zap className="w-4 h-4 text-pink-200" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4 text-teal-200" />;
      case 'CloudRain': return <CloudRain className="w-4 h-4 text-indigo-200" />;
      case 'Disc': return <Disc className="w-4 h-4 text-orange-200" />;
      case 'Flame': return <Flame className="w-4 h-4 text-emerald-200" />;
      default: return <Music2 className="w-4 h-4 text-white" />;
    }
  };

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div id="playlist-view-container" className="flex flex-col h-full space-y-4">
      {/* Search & Action Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            id="search-tracks-input"
            type="text"
            placeholder="Search tracks, artists, albums..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-neutral-900/80 border border-white/10 rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        <button
          id="upload-track-btn"
          onClick={onOpenUpload}
          className="flex items-center justify-center space-x-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-medium border border-white/10 transition shadow-sm"
        >
          <Music2 className="w-3.5 h-3.5 text-pink-400" />
          <span>+ Add Audio File</span>
        </button>
      </div>

      {/* Genre filter tags */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
        {genres.map((genre) => {
          const isSelected = selectedGenre === genre;
          return (
            <button
              key={genre}
              id={`genre-pill-${genre.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => setSelectedGenre(genre)}
              className={`px-3 py-1 rounded-full text-xs whitespace-nowrap font-medium transition ${
                isSelected
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md'
                  : 'bg-neutral-900/60 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-white/5'
              }`}
            >
              {genre === 'Favorites' ? '❤️ Favorites' : genre}
            </button>
          );
        })}
      </div>

      {/* Tracks List */}
      <div
        id="playlist-tracks-list"
        className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[420px] lg:max-h-[520px] scrollbar-thin scrollbar-thumb-neutral-800"
      >
        {filteredTracks.length === 0 ? (
          <div className="py-12 text-center text-neutral-500 space-y-2">
            <Music2 className="w-10 h-10 mx-auto opacity-40 text-purple-400" />
            <p className="text-sm font-medium">No tracks found</p>
            <p className="text-xs text-neutral-600">Try changing your search or import custom audio</p>
          </div>
        ) : (
          filteredTracks.map((track, index) => {
            const isCurrent = currentTrack?.id === track.id;

            return (
              <div
                key={track.id}
                id={`track-item-${track.id}`}
                onClick={() => {
                  if (isCurrent) {
                    onTogglePlay();
                  } else {
                    onSelectTrack(track);
                  }
                }}
                className={`group flex items-center justify-between p-2.5 sm:p-3 rounded-xl transition cursor-pointer border ${
                  isCurrent
                    ? 'bg-purple-950/40 border-purple-500/40 shadow-md shadow-purple-900/10'
                    : 'bg-neutral-900/40 hover:bg-neutral-800/60 border-white/5'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  {/* Track Number / Play button */}
                  <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center border border-white/10">
                    <div className={`absolute inset-0 bg-gradient-to-br ${track.coverGradient} opacity-70`} />
                    <div className="relative z-10">
                      {isCurrent && isPlaying ? (
                        <div className="flex items-end justify-center space-x-0.5 h-4 w-4">
                          <span className="w-1 bg-white animate-[bounce_0.8s_infinite] h-full rounded-sm" />
                          <span className="w-1 bg-white animate-[bounce_0.6s_infinite_0.2s] h-3/4 rounded-sm" />
                          <span className="w-1 bg-white animate-[bounce_0.7s_infinite_0.4s] h-1/2 rounded-sm" />
                        </div>
                      ) : (
                        renderIcon(track.coverIcon)
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h3
                        className={`text-sm font-semibold truncate ${
                          isCurrent ? 'text-purple-300' : 'text-neutral-100 group-hover:text-white'
                        }`}
                      >
                        {track.title}
                      </h3>
                      {track.isProcedural && (
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          Synth
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 truncate">
                      {track.artist} <span className="opacity-40">•</span> {track.album}
                    </p>
                  </div>
                </div>

                {/* Right actions: Duration, Like, Delete */}
                <div className="flex items-center space-x-2.5 sm:space-x-4 pl-2">
                  <span className="text-xs font-mono text-neutral-400">
                    {formatDuration(track.duration)}
                  </span>

                  <button
                    id={`like-track-${track.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLike(track.id);
                    }}
                    className={`p-1.5 rounded-lg transition ${
                      track.liked
                        ? 'text-pink-500 hover:text-pink-400'
                        : 'text-neutral-500 hover:text-neutral-300 opacity-60 group-hover:opacity-100'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${track.liked ? 'fill-pink-500' : ''}`} />
                  </button>

                  {track.id.startsWith('custom-') && (
                    <button
                      id={`delete-track-${track.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteTrack(track.id);
                      }}
                      className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                      title="Remove local track"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <div className="p-1 rounded-full text-neutral-300 group-hover:text-white sm:block hidden">
                    {isCurrent && isPlaying ? (
                      <Pause className="w-4 h-4 text-purple-400" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

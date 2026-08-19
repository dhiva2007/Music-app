import React, { useState, useRef } from 'react';
import { UploadCloud, Music, X, Check, Disc } from 'lucide-react';
import { Track } from '../types';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTrack: (track: Track) => void;
}

const GRADIENTS = [
  'from-purple-600 via-pink-700 to-amber-900',
  'from-blue-600 via-indigo-800 to-slate-950',
  'from-emerald-600 via-teal-800 to-slate-900',
  'from-rose-600 via-orange-700 to-amber-950',
  'from-violet-700 via-purple-900 to-neutral-950',
  'from-amber-600 via-red-800 to-purple-950',
];

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onAddTrack,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('Local Library');
  const [genre, setGenre] = useState('Personal Track');
  const [selectedGradient, setSelectedGradient] = useState(GRADIENTS[0]);
  const [duration, setDuration] = useState<number>(180);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith('audio/') && !selectedFile.name.match(/\.(mp3|wav|ogg|flac|m4a|aac)$/i)) {
      alert('Please choose a valid audio file (MP3, WAV, FLAC, M4A, OGG)');
      return;
    }

    setFile(selectedFile);
    // Strip extension from name for default title
    const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, '');
    const parts = nameWithoutExt.split('-');
    if (parts.length > 1) {
      setArtist(parts[0].trim());
      setTitle(parts.slice(1).join('-').trim());
    } else {
      setTitle(nameWithoutExt);
      setArtist('Local Artist');
    }

    // Get duration via Audio element
    setIsProcessing(true);
    const audioObj = new Audio();
    const objectUrl = URL.createObjectURL(selectedFile);
    audioObj.src = objectUrl;
    audioObj.onloadedmetadata = () => {
      if (audioObj.duration && !isNaN(audioObj.duration) && isFinite(audioObj.duration)) {
        setDuration(Math.round(audioObj.duration));
      }
      setIsProcessing(false);
    };
    audioObj.onerror = () => {
      setIsProcessing(false);
    };
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    const newTrack: Track = {
      id: `custom-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      title: title.trim() || file.name,
      artist: artist.trim() || 'Local Artist',
      album: album.trim() || 'My Music',
      genre: genre.trim() || 'Custom',
      year: new Date().getFullYear(),
      duration: duration || 180,
      audioUrl: objectUrl,
      fileBlob: file,
      isProcedural: false,
      coverGradient: selectedGradient,
      coverIcon: 'Music',
      liked: false,
      lyrics: ['Custom imported local audio file']
    };

    onAddTrack(newTrack);
    onClose();
    // Reset form
    setFile(null);
    setTitle('');
    setArtist('');
  };

  return (
    <div
      id="upload-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="upload-modal-content"
        className="w-full max-w-lg bg-neutral-900 border border-white/10 rounded-2xl p-6 shadow-2xl space-y-6 text-white"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-pink-500/20 text-pink-400">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-wide">Import Audio File</h2>
              <p className="text-xs text-neutral-400">Add your own music (MP3, WAV, FLAC, M4A)</p>
            </div>
          </div>
          <button
            id="close-upload-modal-btn"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Dropzone */}
          <div
            id="audio-dropzone"
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2 ${
              isDragging
                ? 'border-pink-500 bg-pink-500/10'
                : file
                ? 'border-emerald-500/50 bg-emerald-950/20'
                : 'border-neutral-700 bg-neutral-800/40 hover:border-neutral-600 hover:bg-neutral-800/80'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              accept="audio/*,.mp3,.wav,.ogg,.flac,.m4a,.aac"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileSelect(e.target.files[0]);
                }
              }}
            />

            {file ? (
              <>
                <div className="p-3 rounded-full bg-emerald-500/20 text-emerald-400">
                  <Check className="w-6 h-6" />
                </div>
                <div className="text-sm font-medium text-emerald-300 truncate max-w-xs">{file.name}</div>
                <div className="text-xs text-neutral-400">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB • {isProcessing ? 'Reading tags...' : `${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')}`}
                </div>
              </>
            ) : (
              <>
                <div className="p-3 rounded-full bg-neutral-800 text-neutral-400">
                  <Music className="w-6 h-6" />
                </div>
                <div className="text-sm font-medium text-neutral-200">
                  Drag and drop your audio file here, or <span className="text-pink-400 underline">browse</span>
                </div>
                <div className="text-xs text-neutral-500">Supports MP3, WAV, FLAC, M4A, OGG</div>
              </>
            )}
          </div>

          {file && (
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-neutral-400 block mb-1">Track Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Song Title"
                    className="w-full bg-neutral-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-neutral-400 block mb-1">Artist</label>
                  <input
                    type="text"
                    required
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    placeholder="Artist Name"
                    className="w-full bg-neutral-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-neutral-400 block mb-1">Album</label>
                  <input
                    type="text"
                    value={album}
                    onChange={(e) => setAlbum(e.target.value)}
                    placeholder="Album Name"
                    className="w-full bg-neutral-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-neutral-400 block mb-1">Genre</label>
                  <input
                    type="text"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    placeholder="Pop, Rock, Classical..."
                    className="w-full bg-neutral-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-neutral-400 block mb-1.5">Cover Art Theme</label>
                <div className="flex items-center space-x-2">
                  {GRADIENTS.map((grad, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedGradient(grad)}
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${grad} border-2 transition-all flex items-center justify-center ${
                        selectedGradient === grad ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      {selectedGradient === grad && <Disc className="w-3.5 h-3.5 text-white animate-spin" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-white/10">
            <button
              type="button"
              id="cancel-upload-btn"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-400 hover:text-white hover:bg-white/5 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-upload-btn"
              disabled={!file || isProcessing}
              className={`px-5 py-2 rounded-xl text-xs font-medium text-white transition shadow-lg ${
                file && !isProcessing
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-95'
                  : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
              }`}
            >
              Add to Music Library
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

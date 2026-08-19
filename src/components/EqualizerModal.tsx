import React from 'react';
import { Sliders, X, RotateCcw } from 'lucide-react';
import { EqualizerPreset } from '../types';
import { EQUALIZER_PRESETS } from '../data/defaultTracks';

interface EqualizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPreset: EqualizerPreset;
  onPresetChange: (preset: EqualizerPreset) => void;
}

export const EqualizerModal: React.FC<EqualizerModalProps> = ({
  isOpen,
  onClose,
  currentPreset,
  onPresetChange,
}) => {
  if (!isOpen) return null;

  const handleBandChange = (band: keyof Omit<EqualizerPreset, 'name'>, value: number) => {
    onPresetChange({
      ...currentPreset,
      name: 'Custom',
      [band]: value,
    });
  };

  const handleReset = () => {
    const flat = EQUALIZER_PRESETS.find((p) => p.name === 'Flat') || {
      name: 'Flat',
      bass: 0,
      lowMid: 0,
      mid: 0,
      highMid: 0,
      treble: 0,
    };
    onPresetChange(flat);
  };

  const bands: { key: keyof Omit<EqualizerPreset, 'name'>; label: string; freq: string }[] = [
    { key: 'bass', label: 'Bass', freq: '100 Hz' },
    { key: 'lowMid', label: 'Low-Mid', freq: '400 Hz' },
    { key: 'mid', label: 'Mid', freq: '1 kHz' },
    { key: 'highMid', label: 'High-Mid', freq: '3 kHz' },
    { key: 'treble', label: 'Treble', freq: '8 kHz' },
  ];

  return (
    <div
      id="equalizer-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="equalizer-modal-content"
        className="w-full max-w-lg bg-neutral-900 border border-white/10 rounded-2xl p-6 shadow-2xl space-y-6 text-white"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-wide">Sound Equalizer</h2>
              <p className="text-xs text-neutral-400">Tune audio frequencies and acoustic profiles</p>
            </div>
          </div>
          <button
            id="close-equalizer-btn"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Presets List */}
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block mb-2.5">
            Presets
          </label>
          <div className="flex flex-wrap gap-2">
            {EQUALIZER_PRESETS.map((preset) => {
              const isSelected = currentPreset.name === preset.name;
              return (
                <button
                  key={preset.name}
                  id={`eq-preset-${preset.name.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => onPresetChange(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                      : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Frequency Sliders */}
        <div className="grid grid-cols-5 gap-3 pt-2">
          {bands.map((b) => {
            const val = currentPreset[b.key];
            return (
              <div key={b.key} className="flex flex-col items-center space-y-3">
                <span className="text-xs font-mono text-purple-400 font-semibold">
                  {val > 0 ? `+${val}` : val} dB
                </span>

                <div className="h-36 flex items-center justify-center relative py-2">
                  {/* Zero reference line */}
                  <div className="absolute top-1/2 left-0 right-0 h-px bg-white/20 pointer-events-none" />

                  <input
                    type="range"
                    min="-12"
                    max="12"
                    step="1"
                    value={val}
                    onChange={(e) => handleBandChange(b.key, parseFloat(e.target.value))}
                    aria-label={`${b.label} frequency adjustment`}
                    className="h-32 -rotate-90 appearance-none bg-neutral-800 rounded-lg cursor-pointer accent-purple-500 focus:outline-none w-32"
                  />
                </div>

                <div className="text-center">
                  <div className="text-xs font-medium text-neutral-200">{b.label}</div>
                  <div className="text-[10px] text-neutral-500 font-mono">{b.freq}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <button
            id="reset-equalizer-btn"
            onClick={handleReset}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs text-neutral-400 hover:text-white hover:bg-white/5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Flat</span>
          </button>

          <button
            id="done-equalizer-btn"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-medium bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:opacity-90 shadow-md transition"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};

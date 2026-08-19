import React from 'react';
import { Moon, X, Clock, Check } from 'lucide-react';

interface SleepTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  remainingSeconds: number | null;
  onSetTimer: (minutes: number | null) => void;
}

export const SleepTimerModal: React.FC<SleepTimerModalProps> = ({
  isOpen,
  onClose,
  remainingSeconds,
  onSetTimer,
}) => {
  if (!isOpen) return null;

  const timerOptions = [
    { label: 'Off', minutes: null },
    { label: '15 Minutes', minutes: 15 },
    { label: '30 Minutes', minutes: 30 },
    { label: '45 Minutes', minutes: 45 },
    { label: '60 Minutes', minutes: 60 },
  ];

  const formatRemaining = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      id="sleep-timer-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="sleep-timer-modal-content"
        className="w-full max-w-sm bg-neutral-900 border border-white/10 rounded-2xl p-6 shadow-2xl space-y-5 text-white"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
              <Moon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Sleep Timer</h2>
              <p className="text-xs text-neutral-400">Audio will automatically pause</p>
            </div>
          </div>
          <button
            id="close-sleep-timer-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {remainingSeconds !== null && (
          <div className="flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-indigo-300">
            <Clock className="w-4 h-4 animate-spin text-indigo-400" />
            <span className="text-sm font-medium">
              Time remaining: <span className="font-mono font-bold text-white">{formatRemaining(remainingSeconds)}</span>
            </span>
          </div>
        )}

        <div className="space-y-2">
          {timerOptions.map((opt) => {
            const isSelected =
              (opt.minutes === null && remainingSeconds === null) ||
              (opt.minutes !== null && remainingSeconds !== null && Math.ceil(remainingSeconds / 60) === opt.minutes);

            return (
              <button
                key={opt.label}
                id={`sleep-opt-${opt.label.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => {
                  onSetTimer(opt.minutes);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition ${
                  isSelected
                    ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                    : 'bg-neutral-800/60 hover:bg-neutral-800 text-neutral-300'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <Check className="w-4 h-4 text-indigo-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

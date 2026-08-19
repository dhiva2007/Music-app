import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../utils/audioEngine';
import { VisualizerMode } from '../types';

interface VisualizerProps {
  isPlaying: boolean;
  mode: VisualizerMode;
  colorScheme?: string;
}

export const Visualizer: React.FC<VisualizerProps> = ({ isPlaying, mode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = container.clientWidth * window.devicePixelRatio || 300);
    let height = (canvas.height = container.clientHeight * window.devicePixelRatio || 150);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || !canvas) return;
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        width = canvas.width = Math.floor(rect.width * window.devicePixelRatio);
        height = canvas.height = Math.floor(rect.height * window.devicePixelRatio);
      }
    });

    resizeObserver.observe(container);

    let phase = 0;
    const particles: { x: number; y: number; vx: number; vy: number; size: number; alpha: number }[] = [];
    for (let i = 0; i < 45; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        size: Math.random() * 3 + 1,
        alpha: Math.random() * 0.7 + 0.3,
      });
    }

    const render = () => {
      const analyser = audioEngine.getAnalyser();
      const bufferLength = analyser ? analyser.frequencyBinCount : 128;
      const dataArray = new Uint8Array(bufferLength);

      if (analyser && isPlaying) {
        if (mode === 'wave') {
          analyser.getByteTimeDomainData(dataArray);
        } else {
          analyser.getByteFrequencyData(dataArray);
        }
      } else {
        // Ambient idle movement
        for (let i = 0; i < bufferLength; i++) {
          const t = phase + i * 0.1;
          dataArray[i] = Math.max(0, Math.floor(15 + Math.sin(t) * 12 + Math.cos(t * 0.7) * 8));
        }
      }

      ctx.clearRect(0, 0, width, height);
      phase += 0.035;

      if (mode === 'bars') {
        const barCount = 36;
        const barWidth = (width / barCount) * 0.65;
        const gap = (width / barCount) * 0.35;

        for (let i = 0; i < barCount; i++) {
          const dataIndex = Math.floor((i / barCount) * (bufferLength * 0.7));
          const val = dataArray[dataIndex] || 0;
          const barHeight = Math.max(6 * window.devicePixelRatio, (val / 255) * (height * 0.85));

          const x = i * (barWidth + gap) + gap / 2;
          const y = height - barHeight;

          const gradient = ctx.createLinearGradient(0, height, 0, y);
          gradient.addColorStop(0, 'rgba(99, 102, 241, 0.2)');
          gradient.addColorStop(0.5, 'rgba(168, 85, 247, 0.7)');
          gradient.addColorStop(1, 'rgba(236, 72, 153, 0.95)');

          ctx.fillStyle = gradient;
          const radius = 3 * window.devicePixelRatio;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, [radius, radius, 0, 0]);
          ctx.fill();

          // Highlight tip
          ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
          ctx.fillRect(x, y, barWidth, 2 * window.devicePixelRatio);
        }
      } else if (mode === 'wave') {
        ctx.lineWidth = 3 * window.devicePixelRatio;
        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, '#06b6d4');
        gradient.addColorStop(0.5, '#8b5cf6');
        gradient.addColorStop(1, '#ec4899');
        ctx.strokeStyle = gradient;
        ctx.beginPath();

        const sliceWidth = width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = (dataArray[i] / 128.0);
          const y = (v * height) / 2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }

        ctx.stroke();

        // Soft mirror wave fill
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fillStyle = 'rgba(139, 92, 246, 0.08)';
        ctx.fill();
      } else if (mode === 'circle') {
        const centerX = width / 2;
        const centerY = height / 2;
        const baseRadius = Math.min(width, height) * 0.28;

        const count = 48;
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const dataIndex = Math.floor((i / count) * (bufferLength * 0.5));
          const val = dataArray[dataIndex] || 0;
          const amp = (val / 255) * (baseRadius * 0.7);

          const r = baseRadius + amp;
          const x = centerX + Math.cos(angle + phase * 0.5) * r;
          const y = centerY + Math.sin(angle + phase * 0.5) * r;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();
        ctx.lineWidth = 2.5 * window.devicePixelRatio;
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.85)';
        ctx.stroke();

        const radialGrad = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, baseRadius);
        radialGrad.addColorStop(0, 'rgba(168, 85, 247, 0.35)');
        radialGrad.addColorStop(1, 'rgba(99, 102, 241, 0.05)');
        ctx.fillStyle = radialGrad;
        ctx.fill();
      } else if (mode === 'particles') {
        let avgEnergy = 0;
        for (let i = 0; i < 20; i++) {
          avgEnergy += dataArray[i] || 0;
        }
        avgEnergy = avgEnergy / 20 / 255; // 0 to 1

        particles.forEach((p) => {
          p.x += p.vx * (1 + avgEnergy * 2.5);
          p.y += p.vy * (1 + avgEnergy * 2.5);

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          const currentSize = p.size * window.devicePixelRatio * (1 + avgEnergy * 1.5);
          ctx.beginPath();
          ctx.arc(p.x, p.y, currentSize, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(168, 85, 247, ${Math.min(1, p.alpha * (0.6 + avgEnergy * 0.8))})`;
          ctx.shadowBlur = avgEnergy > 0.3 ? 12 : 4;
          ctx.shadowColor = '#ec4899';
          ctx.fill();
          ctx.shadowBlur = 0;
        });
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      resizeObserver.disconnect();
    };
  }, [isPlaying, mode]);

  return (
    <div
      ref={containerRef}
      id="music-visualizer-container"
      aria-label="Audio Visualizer"
      className="relative w-full h-24 sm:h-28 rounded-xl overflow-hidden bg-neutral-900/50 backdrop-blur border border-white/5 shadow-inner"
    >
      <canvas
        ref={canvasRef}
        id="music-visualizer-canvas"
        className="w-full h-full block"
      />
    </div>
  );
};

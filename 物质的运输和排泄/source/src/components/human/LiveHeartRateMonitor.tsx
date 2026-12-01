import React, { useEffect, useRef, useState } from 'react';
import { HeartPulse, Pause, Play, Radio } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export type MonitorPreset =
  | 'rest'
  | 'athlete'
  | 'exercise'
  | 'hypertension'
  | 'hypotension'
  | 'arrhythmia';

interface LiveHeartRateMonitorProps {
  preset: MonitorPreset;
  bpm: number;
  label: string;
}

/**
 * Generates realistic P-QRS-T ECG deflection for normalized phase u in [0, 1).
 */
function sampleEcgWave(u: number, amplitude: number): number {
  let v = 0;
  // P wave
  if (u > 0.08 && u < 0.18) {
    v += 0.14 * Math.sin(((u - 0.08) / 0.1) * Math.PI);
  }
  // Q dip
  if (u >= 0.22 && u < 0.25) {
    v -= 0.18 * Math.sin(((u - 0.22) / 0.03) * Math.PI);
  }
  // R sharp spike
  if (u >= 0.25 && u < 0.30) {
    const t = (u - 0.25) / 0.05;
    v += 1.0 * (t < 0.5 ? t * 2 : (1 - t) * 2);
  }
  // S dip
  if (u >= 0.30 && u < 0.34) {
    v -= 0.28 * Math.sin(((u - 0.30) / 0.04) * Math.PI);
  }
  // T wave
  if (u >= 0.44 && u < 0.62) {
    v += 0.24 * Math.sin(((u - 0.44) / 0.18) * Math.PI);
  }
  return v * amplitude;
}

export const LiveHeartRateMonitor: React.FC<LiveHeartRateMonitorProps> = ({
  preset,
  bpm,
  label,
}) => {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [beatFlash, setBeatFlash] = useState(false);
  const [pulseFlash, setPulseFlash] = useState(false);

  const lineColor =
    preset === 'hypotension'
      ? '#38BDF8'
      : preset === 'arrhythmia'
      ? '#C084FC'
      : preset === 'hypertension'
      ? '#F43F5E'
      : '#34D399';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const logicalW = 720;
    const logicalH = 150;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;

    const baselineY = logicalH * 0.64;
    const sweepSpeed = 135; // pixels per second

    // Circular buffer storing y-values across logicalW pixels
    const trace = new Float32Array(logicalW).fill(baselineY);
    let headX = 0;
    let lastTs = performance.now();

    // Beat state
    let phase = 0;
    let currentPeriod = 60 / Math.max(35, bpm);
    let currentAmp =
      preset === 'hypotension'
        ? 0.52
        : preset === 'hypertension'
        ? 1.15
        : preset === 'athlete'
        ? 1.08
        : 1.0;
    let currentBeatStrong = true;
    let beatTriggeredThisCycle = false;
    let arrhythmiaStep = 0;

    let rafId = 0;

    const arrhythmiaPattern: { period: number; amp: number; strong: boolean }[] = [
      { period: 0.68, amp: 1.0, strong: true },
      { period: 0.44, amp: 0.45, strong: false }, // weak premature beat: heart contracts weakly, pulse not felt
      { period: 0.96, amp: 1.05, strong: true },
      { period: 0.62, amp: 0.95, strong: true },
      { period: 0.48, amp: 0.42, strong: false },
      { period: 0.88, amp: 1.02, strong: true },
    ];

    const drawGrid = () => {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, logicalW, logicalH);

      // Minor grid
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= logicalW; x += 20) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, logicalH);
      }
      for (let y = 0; y <= logicalH; y += 20) {
        ctx.moveTo(0, y);
        ctx.lineTo(logicalW, y);
      }
      ctx.stroke();

      // Major grid
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.55)';
      ctx.beginPath();
      for (let x = 0; x <= logicalW; x += 100) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, logicalH);
      }
      for (let y = 0; y <= logicalH; y += 60) {
        ctx.moveTo(0, y);
        ctx.lineTo(logicalW, y);
      }
      ctx.stroke();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (!paused) {
        const pxAdvance = Math.max(1, Math.round(sweepSpeed * dt));
        const dtPerPx = dt / pxAdvance;

        for (let step = 0; step < pxAdvance; step++) {
          phase += dtPerPx / currentPeriod;

          if (phase >= 1) {
            phase -= 1;
            beatTriggeredThisCycle = false;
            if (preset === 'arrhythmia') {
              const pat = arrhythmiaPattern[arrhythmiaStep % arrhythmiaPattern.length];
              arrhythmiaStep++;
              currentPeriod = pat.period;
              currentAmp = pat.amp;
              currentBeatStrong = pat.strong;
            } else {
              currentPeriod = 60 / Math.max(35, bpm);
              currentAmp =
                preset === 'hypotension'
                  ? 0.52
                  : preset === 'hypertension'
                  ? 1.15
                  : preset === 'athlete'
                  ? 1.08
                  : 1.0;
              currentBeatStrong = true;
            }
          }

          // Trigger flash exactly on R-peak
          if (!beatTriggeredThisCycle && phase >= 0.27) {
            beatTriggeredThisCycle = true;
            setBeatFlash(true);
            setTimeout(() => setBeatFlash(false), 160);
            if (currentBeatStrong) {
              setPulseFlash(true);
              setTimeout(() => setPulseFlash(false), 180);
            }
          }

          const yOffset = sampleEcgWave(phase, 62 * currentAmp);
          trace[headX] = baselineY - yOffset;
          headX = (headX + 1) % logicalW;
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      drawGrid();

      // Draw sweep trace with fade gap right ahead of headX
      const gap = 22;
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = lineColor;
      ctx.shadowColor = lineColor;
      ctx.shadowBlur = 8;

      ctx.beginPath();
      let started = false;
      for (let x = 0; x < logicalW; x++) {
        const distAhead = (x - headX + logicalW) % logicalW;
        if (distAhead < gap) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(x, trace[x]);
          started = true;
        } else {
          ctx.lineTo(x, trace[x]);
        }
      }
      ctx.stroke();

      // Glowing leading dot
      const prevX = (headX - 1 + logicalW) % logicalW;
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = lineColor;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(prevX, trace[prevX], 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [preset, bpm, paused, lineColor]);

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-4 text-white mb-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
        <div className="flex flex-wrap items-center gap-3 text-sm sm:text-base">
          <span className="inline-flex items-center gap-1.5 font-bold text-slate-200">
            <HeartPulse
              className={`h-5 w-5 transition-transform duration-100 ${
                beatFlash ? 'scale-125 text-rose-400' : 'scale-100 text-rose-500'
              }`}
            />
            <span>{t(`实时心率波形监护：${label}`, `Live ECG Heart Rate Monitor: ${label}`)}</span>
          </span>

          {/* Synced Beat & Pulse Indicators */}
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 text-xs sm:text-sm font-semibold">
            <span
              className={`h-2.5 w-2.5 rounded-full transition-all duration-100 ${
                beatFlash ? 'bg-rose-400 scale-125 shadow-[0_0_8px_#fb7185]' : 'bg-rose-900'
              }`}
            />
            <span className="text-slate-300">{t('心跳搏动', 'Heartbeat')}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 text-xs sm:text-sm font-semibold">
            <Radio
              className={`h-3.5 w-3.5 transition-all duration-100 ${
                pulseFlash ? 'text-emerald-400 scale-110' : 'text-slate-600'
              }`}
            />
            <span className="text-slate-300">
              {preset === 'arrhythmia'
                ? t('手腕脉搏（微弱搏动会漏跳）', 'Wrist Pulse (weak beats missed)')
                : t('手腕脉搏同步', 'Wrist Pulse Synced')}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-base font-extrabold tabular-nums" style={{ color: lineColor }}>
            {preset === 'arrhythmia' ? `~${bpm} BPM (${t('不规则', 'Irregular')})` : `${bpm} BPM`}
          </span>
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-600 bg-slate-800 px-3 py-1 text-xs sm:text-sm font-bold text-slate-200 hover:bg-slate-700 transition"
          >
            {paused ? (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>{t('继续跳动', 'Resume')}</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>{t('暂停定格', 'Pause')}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-[140px] rounded-xl border border-slate-800 block"
        aria-label={t('实时心率波形监护图', 'Live ECG Heart Rate Monitor Waveform')}
      />
    </div>
  );
};

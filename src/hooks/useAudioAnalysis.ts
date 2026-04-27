import { useState, useCallback } from "react";

interface AudioAnalysis {
  bpm: number | null;
  key: string | null;
  isAnalyzing: boolean;
  error: string | null;
}

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function detectBPM(channelData: Float32Array, sampleRate: number): number {
  const bufferSize = channelData.length;
  // Downsample for speed
  const downsampleFactor = Math.floor(sampleRate / 4000);
  const downsampled = new Float32Array(Math.floor(bufferSize / downsampleFactor));
  for (let i = 0; i < downsampled.length; i++) {
    downsampled[i] = Math.abs(channelData[i * downsampleFactor]);
  }

  // Low-pass envelope
  const smoothed = new Float32Array(downsampled.length);
  const alpha = 0.05;
  smoothed[0] = downsampled[0];
  for (let i = 1; i < downsampled.length; i++) {
    smoothed[i] = alpha * downsampled[i] + (1 - alpha) * smoothed[i - 1];
  }

  // Autocorrelation for BPM range 60–200
  const effectiveSR = sampleRate / downsampleFactor;
  const minLag = Math.floor(effectiveSR * 60 / 200);
  const maxLag = Math.floor(effectiveSR * 60 / 60);
  const len = Math.min(smoothed.length, maxLag * 2);

  let bestLag = minLag;
  let bestCorr = -Infinity;

  for (let lag = minLag; lag <= Math.min(maxLag, len - 1); lag++) {
    let sum = 0;
    const count = Math.min(len - lag, 4000);
    for (let i = 0; i < count; i++) {
      sum += smoothed[i] * smoothed[i + lag];
    }
    if (sum > bestCorr) {
      bestCorr = sum;
      bestLag = lag;
    }
  }

  const rawBPM = (effectiveSR * 60) / bestLag;
  // Normalize to 60–200 range
  let bpm = rawBPM;
  while (bpm > 200) bpm /= 2;
  while (bpm < 60) bpm *= 2;
  return Math.round(bpm);
}

function detectKey(channelData: Float32Array, sampleRate: number): string {
  const fftSize = 8192;
  // Use offline analysis with simple DFT on a chunk
  const len = Math.min(channelData.length, fftSize * 4);
  const chroma = new Float64Array(12);

  // Simple chroma extraction using frequency bins
  for (let i = 0; i < len - fftSize; i += fftSize) {
    const chunk = channelData.slice(i, i + fftSize);
    // Apply Hanning window
    for (let j = 0; j < fftSize; j++) {
      chunk[j] *= 0.5 * (1 - Math.cos((2 * Math.PI * j) / fftSize));
    }
    // Compute magnitude spectrum via simple DFT for chroma bins
    for (let note = 0; note < 12; note++) {
      for (let octave = 1; octave <= 7; octave++) {
        const freq = 440 * Math.pow(2, (note - 9 + (octave - 4) * 12) / 12);
        const bin = Math.round((freq * fftSize) / sampleRate);
        if (bin > 0 && bin < fftSize / 2) {
          let re = 0, im = 0;
          const omega = (2 * Math.PI * bin) / fftSize;
          for (let j = 0; j < fftSize; j++) {
            re += chunk[j] * Math.cos(omega * j);
            im += chunk[j] * Math.sin(omega * j);
          }
          chroma[note] += Math.sqrt(re * re + im * im);
        }
      }
    }
  }

  // Normalize
  const maxChroma = Math.max(...Array.from(chroma));
  if (maxChroma > 0) {
    for (let i = 0; i < 12; i++) chroma[i] /= maxChroma;
  }

  // Correlate with major/minor profiles (Krumhansl-Schmuckler)
  let bestKey = "C";
  let bestCorr = -Infinity;

  for (let shift = 0; shift < 12; shift++) {
    let majorCorr = 0, minorCorr = 0;
    for (let i = 0; i < 12; i++) {
      const idx = (i + shift) % 12;
      majorCorr += chroma[idx] * MAJOR_PROFILE[i];
      minorCorr += chroma[idx] * MINOR_PROFILE[i];
    }
    if (majorCorr > bestCorr) {
      bestCorr = majorCorr;
      bestKey = NOTE_NAMES[shift] + "maj";
    }
    if (minorCorr > bestCorr) {
      bestCorr = minorCorr;
      bestKey = NOTE_NAMES[shift] + "m";
    }
  }

  return bestKey;
}

export function useAudioAnalysis() {
  const [analysis, setAnalysis] = useState<AudioAnalysis>({
    bpm: null,
    key: null,
    isAnalyzing: false,
    error: null,
  });

  const analyzeFile = useCallback(async (file: File) => {
    setAnalysis({ bpm: null, key: null, isAnalyzing: true, error: null });

    try {
      const arrayBuffer = await file.arrayBuffer();
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      const channelData = audioBuffer.getChannelData(0);
      const sampleRate = audioBuffer.sampleRate;

      const bpm = detectBPM(channelData, sampleRate);
      const key = detectKey(channelData, sampleRate);

      await audioContext.close();

      setAnalysis({ bpm, key, isAnalyzing: false, error: null });
      return { bpm, key };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Analysis failed";
      setAnalysis({ bpm: null, key: null, isAnalyzing: false, error: msg });
      return null;
    }
  }, []);

  return { ...analysis, analyzeFile };
}

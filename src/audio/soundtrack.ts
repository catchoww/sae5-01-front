/**
 * Background soundtrack, played through the Web Audio API rather than an
 * <audio> element: the loop is gapless and the volume can be faded (iOS
 * ignores `audio.volume`).
 *
 * The file holds the loop (32 bars at 130 bpm) plus 1 s before and after it, copied from the
 * other end. Looping between LOOP_START and LOOP_END therefore stays seamless
 * even if the MP3 decoder adds a few milliseconds of silence at the start.
 */
const SOUNDTRACK_URL = '/audio/soundtrack.mp3';
const LOOP_START = 1;
const LOOP_END = LOOP_START + (32 * 4 * 60) / 130;
const VOLUME = 0.35;
const FADE_IN = 2;
const FADE_OUT = 0.6;
const STORAGE_KEY = 'soundtrack';

let enabled = readPreference();
let context: AudioContext | null = null;
let output: GainNode | null = null;
let source: AudioBufferSourceNode | null = null;
let loading: Promise<AudioBuffer> | null = null;
const listeners = new Set<() => void>();

function readPreference(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

function writePreference(on: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // Storage blocked (private mode): the choice only lasts for this visit.
  }
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

function graph(): { context: AudioContext; output: GainNode } {
  if (!context || !output) {
    context = new AudioContext();
    output = context.createGain();
    output.gain.value = 0;
    output.connect(context.destination);
  }
  return { context, output };
}

function load(audioContext: AudioContext): Promise<AudioBuffer> {
  loading ??= fetch(SOUNDTRACK_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Soundtrack request failed with ${response.status}`);
      }
      return response.arrayBuffer();
    })
    .then((data) => audioContext.decodeAudioData(data));
  return loading;
}

function rampTo(value: number, seconds: number): void {
  if (!context || !output) {
    return;
  }
  const now = context.currentTime;
  output.gain.cancelScheduledValues(now);
  output.gain.setValueAtTime(output.gain.value, now);
  output.gain.linearRampToValueAtTime(value, now + seconds);
}

async function play(): Promise<void> {
  const { context: audioContext, output: gain } = graph();
  await audioContext.resume();

  if (!source) {
    let buffer: AudioBuffer;
    try {
      buffer = await load(audioContext);
    } catch {
      // Offline or file missing: switch the toggle back off, a later click retries.
      loading = null;
      enabled = false;
      notify();
      return;
    }
    if (!enabled || source) {
      return;
    }
    source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = LOOP_START;
    source.loopEnd = LOOP_END;
    source.connect(gain);
    source.start(0, LOOP_START);
  }

  rampTo(VOLUME, FADE_IN);
}

function pause(): void {
  rampTo(0, FADE_OUT);
  // Suspending after the fade keeps the position and stops the audio thread.
  window.setTimeout(() => {
    if (!enabled) {
      void context?.suspend();
    }
  }, FADE_OUT * 1000);
}

export function isSoundtrackOn(): boolean {
  return enabled;
}

export function subscribeToSoundtrack(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Must be called from a user gesture (click, key press) the first time. */
export function setSoundtrackOn(on: boolean): void {
  enabled = on;
  writePreference(on);
  notify();
  if (on) {
    void play();
  } else {
    pause();
  }
}

/**
 * Wires the page-level behaviour, once, from main.tsx:
 * - browsers only allow sound after an interaction, so a saved "on" waits
 *   for the first click or key press of the visit;
 * - the music stops while the tab is hidden and comes back with it.
 */
export function initSoundtrack(): void {
  const startOnFirstGesture = () => {
    if (enabled) {
      void play();
    }
  };
  window.addEventListener('pointerdown', startOnFirstGesture, { once: true });
  window.addEventListener('keydown', startOnFirstGesture, { once: true });

  document.addEventListener('visibilitychange', () => {
    if (!context) {
      return;
    }
    if (document.hidden) {
      void context.suspend();
    } else if (enabled) {
      void context.resume();
    }
  });
}

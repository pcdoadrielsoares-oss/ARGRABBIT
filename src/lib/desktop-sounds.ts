export type DesktopSound = "click" | "menu" | "locked" | "close" | "open";

const tones: Record<DesktopSound, readonly number[]> = {
  click: [700],
  menu: [520, 780],
  locked: [440, 330, 220],
  close: [620, 420],
  open: [523, 659, 784],
};

/** Create audio only inside a user gesture, never during SSR or page load. */
export function createDesktopSounds() {
  let context: AudioContext | null = null;
  let output: GainNode | null = null;
  let muted = false;

  function setMuted(value: boolean) {
    muted = value;
    if (context && output) {
      output.gain.cancelScheduledValues(context.currentTime);
      output.gain.setValueAtTime(value ? 0 : 0.14, context.currentTime);
    }
  }

  async function play(sound: DesktopSound) {
    if (muted || typeof window === "undefined" || !window.AudioContext) return;
    try {
      if (!context) {
        context = new window.AudioContext();
        output = context.createGain();
        output.gain.value = 0.14;
        output.connect(context.destination);
      }
      if (context.state === "suspended") await context.resume();
      if (muted || context.state !== "running" || !output) return;

      const duration = sound === "click" ? 0.045 : 0.105;
      const start = context.currentTime;
      tones[sound].forEach((frequency, index) => {
        if (!context || !output) return;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        const at = start + index * (duration + 0.018);
        oscillator.type = sound === "click" || sound === "menu" ? "square" : "triangle";
        oscillator.frequency.setValueAtTime(frequency, at);
        envelope.gain.setValueAtTime(0, at);
        envelope.gain.linearRampToValueAtTime(0.5, at + 0.005);
        envelope.gain.exponentialRampToValueAtTime(0.001, at + duration);
        oscillator.connect(envelope);
        envelope.connect(output);
        oscillator.onended = () => {
          oscillator.disconnect();
          envelope.disconnect();
        };
        oscillator.start(at);
        oscillator.stop(at + duration + 0.01);
      });
    } catch {
      // Audio restrictions must never prevent desktop interactions.
    }
  }

  function dispose() {
    void context?.close().catch(() => {});
    context = null;
    output = null;
  }

  return { play, setMuted, dispose };
}

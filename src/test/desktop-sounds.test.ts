import { afterEach, describe, expect, it, vi } from "vitest";
import { createDesktopSounds } from "@/lib/desktop-sounds";

afterEach(() => vi.unstubAllGlobals());

function mockAudio() {
  const start = vi.fn();
  const masterGain = {
    value: 0,
    cancelScheduledValues: vi.fn(),
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
  const createOscillator = vi.fn(() => ({
    type: "",
    frequency: { setValueAtTime: vi.fn() },
    connect: vi.fn(),
    disconnect: vi.fn(),
    start,
    stop: vi.fn(),
    onended: null,
  }));
  class FakeAudioContext {
    currentTime = 0;
    state = "running";
    destination = {};
    createGain = () => ({ gain: masterGain, connect: vi.fn(), disconnect: vi.fn() });
    createOscillator = createOscillator;
    close = () => Promise.resolve();
  }
  vi.stubGlobal("AudioContext", FakeAudioContext);
  return { start, masterGain };
}

describe("Desktop interaction sounds", () => {
  it("plays a three-tone blocked application alert", async () => {
    const { start } = mockAudio();
    const sounds = createDesktopSounds();
    await sounds.play("locked");
    expect(start).toHaveBeenCalledTimes(3);
    sounds.dispose();
  });

  it("silences active audio and prevents new tones until re-enabled", async () => {
    const { start, masterGain } = mockAudio();
    const sounds = createDesktopSounds();
    await sounds.play("click");
    sounds.setMuted(true);
    expect(masterGain.setValueAtTime).toHaveBeenLastCalledWith(0, 0);
    await sounds.play("locked");
    expect(start).toHaveBeenCalledTimes(1);
    sounds.setMuted(false);
    await sounds.play("menu");
    expect(start).toHaveBeenCalledTimes(3);
    sounds.dispose();
  });
});

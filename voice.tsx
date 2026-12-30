import React from "react";
import { Volume2 } from "lucide-react";
export function Listen({ value }: { value: string }) {
  const [status, set] = React.useState("");
  const active = React.useRef<SpeechSynthesisUtterance | null>(null);
  const stop = () => {
    if (active.current) {
      active.current = null;
      window.speechSynthesis.cancel();
    }
  };
  React.useEffect(() => {
    set("");
    return stop;
  }, [value]);
  function toggle() {
    if (active.current) {
      stop();
      set("");
      return;
    }
    const api = window.speechSynthesis;
    if (!api || !window.SpeechSynthesisUtterance) {
      set("Voice playback unavailable in this browser.");
      return;
    }
    try {
      const voices = api.getVoices().filter((v) => v.localService);
      const lang = /[\u0900-\u097f]/.test(value)
        ? "hi"
        : /[\u0b80-\u0bff]/.test(value)
          ? "ta"
          : "en";
      const voice = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
      if (!voice) {
        set(
          "No matching offline voice available. Try again after device voices load.",
        );
        return;
      }
      const u = new SpeechSynthesisUtterance(value);
      u.voice = voice;
      u.lang = voice.lang;
      active.current = u;
      u.onend = () => {
        if (active.current === u) {
          active.current = null;
          set("");
        }
      };
      u.onerror = () => {
        if (active.current === u) {
          active.current = null;
          set("Playback unavailable.");
        }
      };
      set("Playing on device");
      api.speak(u);
    } catch {
      active.current = null;
      set("Playback unavailable.");
    }
  }
  return (
    <div>
      <button onClick={toggle} disabled={!value.trim()}>
        <Volume2 />
        {status === "Playing on device" ? "Stop reading" : "Listen offline"}
      </button>
      <small aria-live="polite">{status}</small>
    </div>
  );
}

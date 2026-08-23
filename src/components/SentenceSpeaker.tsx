"use client";

import { Volume2 } from "lucide-react";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function getClientSnapshot() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function SentenceSpeaker({ sentence }: { sentence: string }) {
  const supported = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    () => false,
  );

  if (!supported) {
    return null;
  }

  function speak() {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.lang = "en-US";
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }

  return (
    <button
      type="button"
      onClick={speak}
      aria-label="朗读句子"
      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition hover:bg-emerald-200"
    >
      <Volume2 className="h-5 w-5" aria-hidden />
    </button>
  );
}

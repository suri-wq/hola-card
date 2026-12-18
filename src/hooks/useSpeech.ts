import { useCallback, useEffect, useState } from 'react';

// 애플 기기의 장난감/로봇 느낌 음성들 — 기본값으로 고르지 않아요.
const NOVELTY = /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox)\b/i;
// 고품질 음성 표시
const QUALITY = /(premium|enhanced|neural|natural|online|google|siri)/i;
// 자연스러운 기본 스페인어 음성 이름(애플/마이크로소프트)
const GOOD_NAMES = /(m[oó]nica|marisol|jorge|paulina|juan|diego|elvira|[aá]lvaro|helena|laura|pablo|dalia)/i;

function score(v: SpeechSynthesisVoice): number {
  if (!v.lang.toLowerCase().startsWith('es')) return -Infinity;
  let s = 0;
  if (NOVELTY.test(v.name)) s -= 100;
  if (QUALITY.test(v.name)) s += 30;
  if (GOOD_NAMES.test(v.name)) s += 20;
  if (v.lang === 'es-ES') s += 5; // 앱이 스페인(스페인어) 표현 위주라 우선
  return s;
}

/** 브라우저 내장 음성 합성(Web Speech API)으로 스페인어를 읽어줘요. AI API는 쓰지 않아요. */
export function useSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (!supported) return;
    const pick = () => {
      const ranked = window.speechSynthesis
        .getVoices()
        .filter((v) => v.lang.toLowerCase().startsWith('es'))
        .sort((a, b) => score(b) - score(a));
      setVoice(ranked[0] ?? null);
    };
    pick();
    window.speechSynthesis.addEventListener('voiceschanged', pick);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', pick);
  }, [supported]);

  const speak = useCallback(
    (text: string) => {
      if (!supported) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/…/g, ''));
      u.lang = voice?.lang ?? 'es-ES';
      if (voice) u.voice = voice;
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    },
    [supported, voice],
  );

  return { supported, speak };
}

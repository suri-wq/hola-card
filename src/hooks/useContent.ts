import { useEffect, useState } from 'react';
import { BUNDLED, parseContent, type Content } from '../data/content';
import { load, save } from './storage';

const CACHE_KEY = 'holacard:content';
const TIMEOUT_MS = 8000;
/** 카드 JSON 주소. 비어 있으면 서버에 묻지 않고 앱에 묶인 카드만 써요. */
const CARDS_URL = import.meta.env.VITE_CARDS_URL;

function newest(a: Content, b: Content | null): Content {
  return b && b.version > a.version ? b : a;
}

/**
 * 카드 콘텐츠를 가져와요.
 * 1) 바로: 기기에 저장해 둔 것과 앱에 묶인 것 중 version이 높은 것
 * 2) 뒤에서: 서버에서 받아 더 새 version이면 화면에 반영하고 저장
 * 서버가 느리거나 꺼져 있어도 1)로 계속 동작해요.
 */
export function useContent() {
  const [content, setContent] = useState<Content>(() => newest(BUNDLED, parseContent(load<unknown>(CACHE_KEY, null))));

  useEffect(() => {
    if (!CARDS_URL) return;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    fetch(CARDS_URL, { signal: ctrl.signal, cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((raw) => {
        const remote = parseContent(raw);
        if (!remote) return;
        setContent((cur) => {
          if (remote.version <= cur.version) return cur;
          save(CACHE_KEY, remote);
          return remote;
        });
      })
      .catch(() => {
        /* 오프라인·타임아웃: 가진 카드로 계속 써요. */
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      ctrl.abort();
      window.clearTimeout(timer);
    };
  }, []);

  return content;
}

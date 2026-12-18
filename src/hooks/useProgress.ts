import { useCallback, useState } from 'react';
import { load, save } from './storage';

const KEY = 'holacard:known';

/** "알아요"로 표시한 카드 id 목록을 기기에 저장해요. */
export function useProgress() {
  const [known, setKnown] = useState<Set<string>>(() => new Set(load<string[]>(KEY, [])));

  const update = useCallback((fn: (next: Set<string>) => void) => {
    setKnown((prev) => {
      const next = new Set(prev);
      fn(next);
      save(KEY, [...next]);
      return next;
    });
  }, []);

  const markKnown = useCallback((id: string) => update((s) => s.add(id)), [update]);
  const markUnknown = useCallback((id: string) => update((s) => s.delete(id)), [update]);
  const forget = useCallback((ids: string[]) => update((s) => ids.forEach((id) => s.delete(id))), [update]);

  return { known, markKnown, markUnknown, forget };
}

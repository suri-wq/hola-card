import { useCallback, useState } from 'react';
import type { CustomCard, CustomTopic } from '../data/types';
import { load, save } from './storage';

const KEY = 'holacard:custom';
export const DEFAULT_TOPIC_ID = 'mine';

interface CustomData {
  topics: CustomTopic[];
  cards: CustomCard[];
}

const initial: CustomData = { topics: [{ id: DEFAULT_TOPIC_ID, name: '내 카드' }], cards: [] };

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/** 사용자가 만든 주제와 카드를 기기에 저장해요. */
export function useCustom() {
  const [data, setData] = useState<CustomData>(() => {
    const d = load<CustomData>(KEY, initial);
    // "내 카드" 기본 주제는 항상 있어야 해요.
    if (!d.topics.some((t) => t.id === DEFAULT_TOPIC_ID)) d.topics = [initial.topics[0], ...d.topics];
    return d;
  });

  const update = useCallback((fn: (d: CustomData) => CustomData) => {
    setData((prev) => {
      const next = fn(prev);
      save(KEY, next);
      return next;
    });
  }, []);

  const addTopic = useCallback(
    (name: string): string => {
      const id = uid('t');
      update((d) => ({ ...d, topics: [...d.topics, { id, name: name.trim() }] }));
      return id;
    },
    [update],
  );

  const removeTopic = useCallback(
    (id: string) => {
      if (id === DEFAULT_TOPIC_ID) return;
      update((d) => ({ topics: d.topics.filter((t) => t.id !== id), cards: d.cards.filter((c) => c.topicId !== id) }));
    },
    [update],
  );

  const addCards = useCallback(
    (topicId: string, list: { es: string; ko: string; note?: string }[]) => {
      update((d) => ({ ...d, cards: [...d.cards, ...list.map((c) => ({ ...c, topicId, id: uid('c') }))] }));
    },
    [update],
  );

  const removeCard = useCallback(
    (id: string) => update((d) => ({ ...d, cards: d.cards.filter((c) => c.id !== id) })),
    [update],
  );

  return { topics: data.topics, cards: data.cards, addTopic, removeTopic, addCards, removeCard };
}

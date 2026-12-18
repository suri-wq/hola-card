import { useEffect, useMemo, useRef, useState } from 'react';
import { AddScreen } from './components/AddScreen';
import { HomeScreen } from './components/HomeScreen';
import { StudyScreen } from './components/StudyScreen';
import { CATEGORY_LABEL, type Category, type Card, type CustomCard, type StudyCard } from './data/types';
import { useContent } from './hooks/useContent';
import { DEFAULT_TOPIC_ID, useCustom } from './hooks/useCustom';
import { useProgress } from './hooks/useProgress';
import { useRoute, type Route } from './hooks/useRoute';
import { useSpeech } from './hooks/useSpeech';

const TODAY_SIZE = 10;

function fromCard(c: Card, category: Category): StudyCard {
  return { ...c, label: CATEGORY_LABEL[category], custom: false };
}

function fromCustom(c: CustomCard, topicName: string): StudyCard {
  return { id: c.id, label: topicName, ko: c.ko, es: c.es, note: c.note, custom: true };
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function App() {
  const { route, push, back } = useRoute();
  const { known, markKnown, markUnknown, forget } = useProgress();
  const custom = useCustom();
  const speech = useSpeech();
  const { topics } = useContent();
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number>();

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2400);
  };
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const topicName = (id: string) => custom.topics.find((t) => t.id === id)?.name ?? '내 카드';

  // 학습을 시작한 순간의 카드 묶음을 고정해요. (seed가 바뀔 때만 새로 섞어요)
  const study = useMemo(() => {
    if (route.name !== 'study') return null;
    const customAll = custom.cards.map((c) => fromCustom(c, topicName(c.topicId)));

    if (route.source === 'today') {
      const builtIn = topics.flatMap((t) => t.cards.map((c) => fromCard(c, t.category)));
      const pool = [...builtIn, ...customAll];
      const unknown = shuffle(pool.filter((c) => !known.has(c.id)));
      const rest = shuffle(pool.filter((c) => known.has(c.id)));
      return { title: '오늘의 카드', deck: [...unknown, ...rest].slice(0, TODAY_SIZE) };
    }
    if (route.source === 'topic') {
      const topic = topics.find((t) => t.id === route.topicId);
      if (!topic) return { title: '', deck: [] };
      const cards = topic.cards.map((c) => fromCard(c, topic.category));
      const unknown = cards.filter((c) => !known.has(c.id));
      return { title: topic.title, deck: shuffle(unknown.length ? unknown : cards) };
    }
    const mine = custom.cards.filter((c) => c.topicId === route.topicId).map((c) => fromCustom(c, topicName(c.topicId)));
    const unknown = mine.filter((c) => !known.has(c.id));
    return { title: topicName(route.topicId ?? ''), deck: shuffle(unknown.length ? unknown : mine) };
    // known·custom이 바뀌어도 진행 중인 덱은 그대로 둬요.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  const go = (r: Route) => push(r);
  const seed = () => Date.now();

  let screen;
  if (route.name === 'study' && study) {
    screen = (
      <StudyScreen
        key={(route as { seed: number }).seed}
        title={study.title}
        initialDeck={study.deck}
        speech={speech}
        onKnown={markKnown}
        onUnknown={markUnknown}
        onDeleteCustom={(id) => {
          custom.removeCard(id);
          forget([id]);
        }}
        onHome={back}
      />
    );
  } else if (route.name === 'add') {
    screen = (
      <AddScreen
        topics={custom.topics}
        initialTopicId={route.topicId ?? DEFAULT_TOPIC_ID}
        onCreateTopic={custom.addTopic}
        onSave={(topicId, cards) => {
          custom.addCards(topicId, cards);
          back();
          showToast(`${topicName(topicId)}에 카드 ${cards.length}장을 추가했어요`);
        }}
      />
    );
  } else {
    screen = (
      <HomeScreen
        topics={topics}
        known={known}
        customTopics={custom.topics}
        customCards={custom.cards}
        onStartToday={() => go({ name: 'study', source: 'today', seed: seed() })}
        onOpenTopic={(topicId) => go({ name: 'study', source: 'topic', topicId, seed: seed() })}
        onOpenCustom={(topicId) => {
          const has = custom.cards.some((c) => c.topicId === topicId);
          go(has ? { name: 'study', source: 'custom', topicId, seed: seed() } : { name: 'add', topicId });
        }}
        onAdd={() => go({ name: 'add' })}
        onRemoveTopic={(topicId) => {
          const name = topicName(topicId);
          forget(custom.cards.filter((c) => c.topicId === topicId).map((c) => c.id));
          custom.removeTopic(topicId);
          showToast(`${name} 주제를 삭제했어요`);
        }}
      />
    );
  }

  return (
    <>
      {screen}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}

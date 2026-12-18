import { useState } from 'react';
import { CATEGORY_LABEL, type Category, type CustomCard, type CustomTopic, type Topic } from '../data/types';
import { DEFAULT_TOPIC_ID } from '../hooks/useCustom';
import { PlusIcon, Mascot } from './Icons';

type Tab = 'all' | Category;
const TABS: Tab[] = ['all', 'situation', 'grammar', 'slang', 'false'];
const MARK: Record<Category, { char: string; cls: string }> = {
  situation: { char: '☕️', cls: 'tile-blue' },
  grammar: { char: '🧩', cls: 'tile-green' },
  slang: { char: '💬', cls: 'tile-orange' },
  false: { char: '🙈', cls: 'tile-red' },
};

interface Props {
  topics: Topic[];
  known: Set<string>;
  customTopics: CustomTopic[];
  customCards: CustomCard[];
  onStartToday: () => void;
  onOpenTopic: (topicId: string) => void;
  onOpenCustom: (topicId: string) => void;
  onAdd: () => void;
  onRemoveTopic: (topicId: string) => void;
}

export function HomeScreen(props: Props) {
  const { topics, known, customTopics, customCards } = props;
  const [tab, setTab] = useState<Tab>('all');
  const [editing, setEditing] = useState(false);

  const totalCards = topics.reduce((n, t) => n + t.cards.length, 0) + customCards.length;
  const knownCount =
    topics.reduce((n, t) => n + t.cards.filter((c) => known.has(c.id)).length, 0) +
    customCards.filter((c) => known.has(c.id)).length;
  const visible = topics.filter((t) => tab === 'all' || t.category === tab);

  return (
    <main className="screen home">
      <header className="hero">
        <div>
        <h1>
          ¡Buenas! 오늘은
          <br />
          10장만 해볼까요?
        </h1>
        <p className="muted">
          외운 카드 <strong className="accent">{knownCount}</strong> / {totalCards}
        </p>
        </div>
        <Mascot size={76} bob />
      </header>

      <section className="today" aria-label="오늘의 카드">
        <span className="today-label">🌻 오늘의 카드</span>
        <span className="today-title">10장 · 약 5분</span>
        <span className="today-sub">아직 모르는 카드부터 골라 드려요</span>
        <button className="today-btn" onClick={props.onStartToday}>
          시작하기
        </button>
      </section>

      <div className="tabs" role="group" aria-label="카테고리">
        {TABS.map((t) => (
          <button key={t} className={`tab ${tab === t ? 'on' : ''}`} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t === 'all' ? '전체' : CATEGORY_LABEL[t]}
          </button>
        ))}
      </div>

      <ul className="list">
        {visible.map((t) => {
          const done = t.cards.filter((c) => known.has(c.id)).length;
          const levels = [...new Set(t.cards.map((c) => c.level))].sort().join('–');
          return (
            <li key={t.id}>
              <button className="row" onClick={() => props.onOpenTopic(t.id)}>
                <span className={`tile ${MARK[t.category].cls}`} aria-hidden>
                  {MARK[t.category].char}
                </span>
                <span className="row-main">
                  <span className="row-title">
                    {t.title}
                    <span className="badge">{levels}</span>
                  </span>
                  <span className="bar" aria-hidden>
                    <span className="bar-fill" style={{ width: `${(done / t.cards.length) * 100}%` }} />
                  </span>
                </span>
                <span className="row-count">
                  {done}/{t.cards.length}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <section className="mine" aria-label="내 주제">
        <div className="mine-head">
          <h2>내 주제</h2>
          <div className="mine-actions">
            {customTopics.length > 1 && (
              <button className="text-btn" onClick={() => setEditing((e) => !e)}>
                {editing ? '완료' : '편집'}
              </button>
            )}
            <button className="chip-btn" onClick={props.onAdd}>
              <PlusIcon /> 카드 추가
            </button>
          </div>
        </div>
        <ul className="list">
          {customTopics.map((t) => {
            const count = customCards.filter((c) => c.topicId === t.id).length;
            return (
              <li key={t.id} className="row-wrap">
                <button className="row" onClick={() => props.onOpenCustom(t.id)}>
                  <span className="tile tile-grey" aria-hidden>
                    📒
                  </span>
                  <span className="row-main">
                    <span className="row-title">{t.name}</span>
                    {count === 0 && <span className="row-sub">눌러서 첫 카드를 추가해 보세요</span>}
                  </span>
                  <span className="row-count">{count}장</span>
                </button>
                {editing && t.id !== DEFAULT_TOPIC_ID && (
                  <button className="danger-btn" onClick={() => props.onRemoveTopic(t.id)} aria-label={`${t.name} 삭제`}>
                    삭제
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}

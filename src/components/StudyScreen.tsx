import { useState } from 'react';
import type { StudyCard } from '../data/types';
import { SpeakerIcon, Mascot } from './Icons';

interface Props {
  title: string;
  initialDeck: StudyCard[];
  speech: { supported: boolean; speak: (t: string) => void };
  onKnown: (id: string) => void;
  onUnknown: (id: string) => void;
  onDeleteCustom: (id: string) => void;
  onHome: () => void;
}

export function StudyScreen(props: Props) {
  const { speech } = props;
  const [deck, setDeck] = useState(props.initialDeck);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [missed, setMissed] = useState<StudyCard[]>([]);

  const answer = (isKnown: boolean) => {
    const card = deck[index];
    if (isKnown) props.onKnown(card.id);
    else {
      props.onUnknown(card.id);
      setMissed((m) => [...m, card]);
    }
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  const removeCurrent = () => {
    const card = deck[index];
    props.onDeleteCustom(card.id);
    setDeck((d) => d.filter((c) => c.id !== card.id));
    setFlipped(false);
  };

  if (deck.length === 0) {
    return (
      <main className="screen center">
        <Mascot size={80} />
        <p className="muted">공부할 카드가 없어요.</p>
        <button className="btn ghost wide" onClick={props.onHome}>
          홈으로
        </button>
      </main>
    );
  }

  if (index >= deck.length) {
    const correct = deck.length - missed.length;
    return (
      <main className="screen center result">
        <Mascot size={96} mood={correct === deck.length ? 'wow' : 'happy'} bob />
        <p className="result-big">{correct === deck.length ? '¡Perfecto!' : '¡Bien hecho!'}</p>
        <h2>
          {deck.length}장 중 <span className="accent">{correct}장</span>을 알았어요
        </h2>
        <p className="muted">{missed.length > 0 ? '모르는 카드만 한 번 더 보면 훨씬 오래 기억나요' : '전부 알고 있어요. 내일 또 만나요!'}</p>
        <div className="stack">
          {missed.length > 0 && (
            <button
              className="btn primary wide"
              onClick={() => {
                setDeck(missed);
                setMissed([]);
                setIndex(0);
              }}
            >
              모르는 카드 {missed.length}장 다시 보기
            </button>
          )}
          <button className={`btn wide ${missed.length > 0 ? 'ghost' : 'primary'}`} onClick={props.onHome}>
            홈으로
          </button>
        </div>
      </main>
    );
  }

  const card = deck[index];
  return (
    <main className="screen study">
      <div className="study-head">
        <span className="study-title">{props.title}</span>
        <span className="muted">
          {index + 1} / {deck.length}
        </span>
      </div>
      <div className="bar large" aria-hidden>
        <span className="bar-fill" style={{ width: `${(index / deck.length) * 100}%` }} />
      </div>

      <div className="card-area">
        {!flipped ? (
          <button key={`f-${card.id}`} className="card front" onClick={() => setFlipped(true)} aria-label="카드 뒤집기">
            <Chips card={card} />
            {card.situation && <span className="situation">{card.situation}</span>}
            <span className="card-ko">{card.ko}</span>
            <span className="hint">👆 스페인어로 말해 보고 탭하세요</span>
          </button>
        ) : (
          <div key={`b-${card.id}`} className="card back">
            <div className="back-head">
              <Chips card={card} />
              <button className="text-btn" onClick={() => setFlipped(false)}>
                앞면 보기
              </button>
            </div>
            <div className="es-row">
              <span className="card-es" lang="es">
                {card.es}
              </span>
              {speech.supported && (
                <button className="speak" aria-label="발음 듣기" onClick={() => speech.speak(card.es)}>
                  <SpeakerIcon />
                </button>
              )}
            </div>
            <span className="back-ko">{card.ko}</span>

            {!card.custom && (
              <div className="info">
                <Info label="포인트">{card.point}</Info>
                {card.variants && card.variants.length > 0 && (
                  <Info label="변형">
                    {card.variants.map((v) => (
                      <span key={v.es} className="variant">
                        <span lang="es">{v.es}</span>
                        <span className="muted">{v.ko}</span>
                      </span>
                    ))}
                  </Info>
                )}
                <Info label="뉘앙스">{card.nuance}</Info>
              </div>
            )}
            {card.custom && card.note && (
              <div className="info">
                <Info label="메모">{card.note}</Info>
              </div>
            )}
            {card.custom && (
              <button className="text-btn danger" onClick={removeCurrent}>
                이 카드 삭제
              </button>
            )}
          </div>
        )}
      </div>

      <div className="answer-row">
        <button className="btn secondary" onClick={() => answer(false)}>
          🤔 다시 볼래요
        </button>
        <button className="btn primary" onClick={() => answer(true)}>
          🙌 알아요
        </button>
      </div>
    </main>
  );
}

function Chips({ card }: { card: StudyCard }) {
  return (
    <span className="chips">
      <span className="chip">{card.label}</span>
      {card.level && <span className="chip chip-blue">{card.level}</span>}
    </span>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="info-item">
      <span className="info-label">{label}</span>
      <span className="info-text">{children}</span>
    </div>
  );
}

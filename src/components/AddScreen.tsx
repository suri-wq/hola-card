import { useMemo, useState } from 'react';
import type { CustomTopic } from '../data/types';
import { parseLines, type ParsedLine } from '../lib/parse';

interface Props {
  topics: CustomTopic[];
  initialTopicId: string;
  onCreateTopic: (name: string) => string;
  onSave: (topicId: string, cards: { es: string; ko: string; note?: string }[]) => void;
}

const PLACEHOLDER = 'Me da igual = 상관없어\nEchar de menos = 그리워하다 // 스페인에서 많이 써요';

export function AddScreen({ topics, initialTopicId, onCreateTopic, onSave }: Props) {
  const [text, setText] = useState('');
  const [topicId, setTopicId] = useState(initialTopicId);
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const lines = useMemo(() => parseLines(text), [text]);
  const ok = lines.filter((l): l is Extract<ParsedLine, { ok: true }> => l.ok);
  const selected = topics.find((t) => t.id === topicId) ?? topics[0];

  const createTopic = () => {
    const name = newName.trim();
    if (!name) return;
    setTopicId(onCreateTopic(name));
    setNewName('');
    setNewOpen(false);
  };

  return (
    <main className="screen add">
      <div className="add-body">
        <div className="field">
          <label htmlFor="lines" className="field-label">
            한 줄에 하나씩 적어 주세요
          </label>
          <span className="muted small">스페인어 = 뜻 · 메모는 // 뒤에 (선택) · 여러 줄 붙여넣기 OK</span>
          <textarea
            id="lines"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={PLACEHOLDER}
            rows={6}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
        </div>

        <div className="field">
          <span className="field-label">주제</span>
          <div className="chip-wrap">
            {topics.map((t) => (
              <button
                key={t.id}
                className={`pick ${t.id === selected.id ? 'on' : ''}`}
                aria-pressed={t.id === selected.id}
                onClick={() => setTopicId(t.id)}
              >
                {t.name}
              </button>
            ))}
            <button className="pick dashed" onClick={() => setNewOpen((o) => !o)} aria-expanded={newOpen}>
              + 새 주제
            </button>
          </div>
          {newOpen && (
            <form
              className="new-topic"
              onSubmit={(e) => {
                e.preventDefault();
                createTopic();
              }}
            >
              <label htmlFor="newTopic" className="sr-only">
                새 주제 이름
              </label>
              <input
                id="newTopic"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="예: 넷플릭스 표현"
                maxLength={20}
                autoFocus
              />
              <button type="submit" className="dark-btn" disabled={!newName.trim()}>
                만들기
              </button>
            </form>
          )}
        </div>

        {lines.length > 0 && (
          <div className="field">
            <span className="field-label">미리보기 · 카드 {ok.length}장</span>
            {lines.map((l, i) =>
              l.ok ? (
                <div key={i} className="preview">
                  <span className="preview-es" lang="es">
                    {l.es}
                  </span>
                  <span className="preview-ko">{l.ko}</span>
                  {l.note && <span className="muted small">메모 · {l.note}</span>}
                </div>
              ) : (
                <div key={i} className="preview bad">
                  <span className="preview-es">{l.raw}</span>
                  <span className="error">‘=’ 뒤에 뜻을 적어 주세요</span>
                </div>
              ),
            )}
          </div>
        )}
      </div>

      <div className="add-foot">
        <button
          className="btn primary wide"
          disabled={ok.length === 0}
          onClick={() => onSave(selected.id, ok.map(({ es, ko, note }) => ({ es, ko, note })))}
        >
          {ok.length > 0 ? `${selected.name}에 ${ok.length}장 추가하기` : '추가할 카드를 적어 주세요'}
        </button>
      </div>
    </main>
  );
}

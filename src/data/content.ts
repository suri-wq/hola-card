import bundled from '../../content/cards.json';
import type { Card, Category, Level, Topic, Variant } from './types';

/**
 * 카드 콘텐츠 묶음. 서버에 올리는 JSON(content/cards.json)과 같은 모양이에요.
 * version은 올릴 때마다 1씩 키워 주세요. 기기는 가진 것보다 높은 version만 받아들여요.
 */
export interface Content {
  version: number;
  updatedAt?: string;
  topics: Topic[];
}

const CATEGORIES: Category[] = ['situation', 'grammar', 'slang', 'false'];
const LEVELS: Level[] = ['B1', 'B2'];

const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

function parseVariant(v: unknown): Variant | null {
  return isObj(v) && isStr(v.es) && isStr(v.ko) ? { es: v.es, ko: v.ko } : null;
}

function parseCard(c: unknown): Card | null {
  if (!isObj(c)) return null;
  if (!isStr(c.id) || !isStr(c.ko) || !isStr(c.es)) return null;
  if (!LEVELS.includes(c.level as Level)) return null;
  const variants = Array.isArray(c.variants) ? c.variants.map(parseVariant).filter((v): v is Variant => !!v) : [];
  return {
    id: c.id,
    level: c.level as Level,
    situation: typeof c.situation === 'string' ? c.situation : '',
    ko: c.ko,
    es: c.es,
    point: typeof c.point === 'string' ? c.point : '',
    variants,
    nuance: typeof c.nuance === 'string' ? c.nuance : '',
  };
}

/**
 * 서버·캐시에서 온 값을 검사해요. 틀린 카드는 건너뛰고,
 * 전체 모양이 깨졌거나 쓸 수 있는 카드가 하나도 없으면 null이에요.
 */
export function parseContent(raw: unknown): Content | null {
  if (!isObj(raw) || typeof raw.version !== 'number' || !Array.isArray(raw.topics)) return null;
  const seen = new Set<string>();
  const topics: Topic[] = [];
  for (const t of raw.topics) {
    if (!isObj(t) || !isStr(t.id) || !isStr(t.title) || !CATEGORIES.includes(t.category as Category)) continue;
    if (!Array.isArray(t.cards)) continue;
    const cards = t.cards
      .map(parseCard)
      .filter((c): c is Card => !!c && !seen.has(c.id) && (seen.add(c.id), true));
    if (cards.length > 0) topics.push({ id: t.id, title: t.title, category: t.category as Category, cards });
  }
  if (topics.length === 0) return null;
  return { version: raw.version, updatedAt: isStr(raw.updatedAt) ? raw.updatedAt : undefined, topics };
}

/** 앱에 함께 묶인 기본 콘텐츠: 처음 켰을 때나 오프라인일 때 써요. */
export const BUNDLED: Content = parseContent(bundled)!;

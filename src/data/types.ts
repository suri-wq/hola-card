export type Category = 'situation' | 'grammar' | 'slang' | 'false';
export type Level = 'B1' | 'B2';

export interface Variant {
  es: string;
  ko: string;
}

/** 기본 제공 카드 */
export interface Card {
  id: string;
  level: Level;
  /** 어떤 상황에서 쓰는지 */
  situation: string;
  /** 앞면: 한국어 문장 */
  ko: string;
  /** 뒷면: 스페인어 */
  es: string;
  /** 문법·단어 포인트 */
  point: string;
  /** 변형 예문 */
  variants: Variant[];
  /** 뉘앙스·지역 차이 */
  nuance: string;
}

export interface Topic {
  id: string;
  category: Category;
  title: string;
  cards: Card[];
}

/** 사용자가 만든 주제와 카드 */
export interface CustomTopic {
  id: string;
  name: string;
}

export interface CustomCard {
  id: string;
  topicId: string;
  es: string;
  ko: string;
  note?: string;
}

/** 학습 화면에서 기본 카드와 내 카드를 같은 모양으로 다루기 위한 형태 */
export interface StudyCard {
  id: string;
  label: string;
  level?: Level;
  situation?: string;
  ko: string;
  es: string;
  point?: string;
  variants?: Variant[];
  nuance?: string;
  note?: string;
  custom: boolean;
}

export const CATEGORY_LABEL: Record<Category, string> = {
  situation: '상황',
  grammar: '문법 패턴',
  slang: '구어체',
  false: '헷갈리는 단어',
};

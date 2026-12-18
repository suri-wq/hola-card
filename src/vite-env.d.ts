/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 카드 JSON을 받아올 주소 (예: https://example.com/hola-card/cards.json) */
  readonly VITE_CARDS_URL?: string;
}

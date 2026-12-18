/** WebView에서 localStorage가 막혀 있어도 앱이 멈추지 않도록 감싸요. */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장 실패는 무시: 이번 세션 동안은 메모리 상태로 동작해요. */
  }
}

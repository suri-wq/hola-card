export type ParsedLine =
  | { ok: true; raw: string; es: string; ko: string; note?: string }
  | { ok: false; raw: string };

/**
 * "스페인어 = 뜻 // 메모" 형식의 여러 줄을 카드로 바꿔요.
 * 빈 줄은 건너뛰고, '='가 없거나 한쪽이 비어 있으면 오류 줄로 돌려줘요.
 */
export function parseLines(text: string): ParsedLine[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((raw): ParsedLine => {
      const eq = raw.indexOf('=');
      if (eq < 0) return { ok: false, raw };
      const es = raw.slice(0, eq).trim();
      let rest = raw.slice(eq + 1);
      let note: string | undefined;
      const slash = rest.indexOf('//');
      if (slash >= 0) {
        note = rest.slice(slash + 2).trim() || undefined;
        rest = rest.slice(0, slash);
      }
      const ko = rest.trim();
      if (!es || !ko) return { ok: false, raw };
      return { ok: true, raw, es, ko, note };
    });
}

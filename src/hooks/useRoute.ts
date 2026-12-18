import { useCallback, useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'study'; source: 'today' | 'topic' | 'custom'; topicId?: string; seed: number }
  | { name: 'add'; topicId?: string };

/**
 * 라이브러리 없이 history API로 화면을 전환해요.
 * 토스 내비게이션 바의 뒤로 가기, 안드로이드 뒤로 가기가 popstate로 들어오고,
 * 첫 화면(홈)에서 뒤로 가면 쌓인 기록이 없어서 미니앱이 닫혀요.
 */
export function useRoute() {
  const [route, setRoute] = useState<Route>(() => (history.state as Route | null) ?? { name: 'home' });

  useEffect(() => {
    const onPop = (e: PopStateEvent) => setRoute((e.state as Route | null) ?? { name: 'home' });
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const push = useCallback((next: Route) => {
    history.pushState(next, '');
    setRoute(next);
  }, []);

  const replace = useCallback((next: Route) => {
    history.replaceState(next, '');
    setRoute(next);
  }, []);

  const back = useCallback(() => history.back(), []);

  return { route, push, replace, back };
}

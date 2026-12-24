import { useMemo, useSyncExternalStore } from 'react';

import { nowInSaoPaulo, type SaoPauloNow } from '@/lib/restaurants-now';

const currentMinute = () => Math.floor(Date.now() / 60_000);

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 10_000);
  return () => clearInterval(timer);
}

/**
 * A hora de São Paulo, atualizada a cada minuto. null no HTML gerado no build e na primeira
 * renderização do navegador: a hora do build não serve, e as duas precisam sair iguais.
 */
export function useSaoPauloNow(): SaoPauloNow | null {
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);
  return useMemo(
    () => (minute === null ? null : nowInSaoPaulo(new Date(minute * 60_000))),
    [minute],
  );
}

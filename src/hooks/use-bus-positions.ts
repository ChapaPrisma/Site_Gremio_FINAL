import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';

import { fetchBusPositions, type BusPositions } from '@/lib/buses';

// A cada quanto tempo a tela pergunta onde estão os ônibus.
const intervalMs = 20_000;
// Depois de 3 falhas seguidas, pergunta com menos frequência: a SPTrans pode estar fora do ar.
const slowIntervalMs = 60_000;

/**
 * Posição ao vivo dos ônibus, atualizada a cada ~20 s só enquanto a tela está aberta e visível:
 * para quando a pessoa troca de tela ou de aba, ou quando o app vai para o fundo (no navegador,
 * o AppState segue a visibilidade da aba). null enquanto a primeira resposta não chega.
 */
export function useBusPositions(): BusPositions | null {
  const [positions, setPositions] = useState<BusPositions | null>(null);

  useFocusEffect(
    useCallback(() => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      let active = true;
      let failures = 0;
      let waiting = false;

      async function update() {
        clearTimeout(timer);
        if (waiting || AppState.currentState !== 'active') return;
        waiting = true;
        const result = await fetchBusPositions();
        waiting = false;
        if (!active) return;
        failures = result.ok ? 0 : failures + 1;
        setPositions(result);
        timer = setTimeout(update, failures > 2 ? slowIntervalMs : intervalMs);
      }

      update();
      // Ao voltar para a tela, atualiza na hora; ao sair, o update seguinte não roda.
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') update();
        else clearTimeout(timer);
      });
      return () => {
        active = false;
        clearTimeout(timer);
        subscription.remove();
      };
    }, []),
  );

  return positions;
}

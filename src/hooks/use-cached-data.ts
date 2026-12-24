import { useEffect, useState } from 'react';

export type CachedData<T> =
  | { status: 'loading' }
  // retry: tenta buscar de novo.
  | { status: 'error'; retry?: () => void }
  // offline: a busca falhou e o que aparece é a cópia guardada no aparelho.
  | { status: 'ready'; data: T; offline: boolean };

// Mostra na hora a cópia guardada no aparelho e troca pela versão do banco quando ela chega.
// Sem internet, fica com a cópia e avisa (offline). Sem cópia e sem internet, dá erro.
// As funções de buscar e de ler a cópia ficam em src/lib/, uma por tipo de dado.
export function useCachedData<T>(
  fetchFresh: () => Promise<T>,
  readCached: () => Promise<T | null>,
): CachedData<T> {
  const [state, setState] = useState<CachedData<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let fresh = false;
    readCached().then((cached) => {
      if (active && !fresh && cached) setState({ status: 'ready', data: cached, offline: false });
    });
    fetchFresh()
      .then((data) => {
        fresh = true;
        if (active) setState({ status: 'ready', data, offline: false });
      })
      .catch(async () => {
        const cached = await readCached();
        if (!active) return;
        setState(
          cached
            ? { status: 'ready', data: cached, offline: true }
            : {
                status: 'error',
                retry: () => {
                  setState({ status: 'loading' });
                  setAttempt((count) => count + 1);
                },
              },
        );
      });
    return () => {
      active = false;
    };
    // As funções vêm de src/lib/ e não mudam entre renderizações.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  return state;
}

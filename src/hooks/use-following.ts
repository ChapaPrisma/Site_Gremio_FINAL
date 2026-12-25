import { useEffect, useState } from 'react';

import { readCachedJson, writeCachedJson } from '@/lib/cache';
import { defaultFollowing, type Following } from '@/lib/tracks';

// O que a pessoa acompanha na Agenda. Fica só no aparelho: não há login e nada vai para o servidor.
const cacheKey = 'agenda:following';

export function useFollowing(): [Following, (next: Following) => void] {
  const [following, setFollowing] = useState(defaultFollowing);

  useEffect(() => {
    let active = true;
    readCachedJson<Following>(cacheKey).then((saved) => {
      if (active && saved?.levels) setFollowing(saved);
    });
    return () => {
      active = false;
    };
  }, []);

  return [
    following,
    (next) => {
      setFollowing(next);
      writeCachedJson(cacheKey, next);
    },
  ];
}

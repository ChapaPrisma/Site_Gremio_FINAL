import { createContext } from 'react';

import type { Tone } from '@/constants/theme';

// A faixa em que o componente está. Só o app precisa: na web, quem troca as cores é o CSS.
export const ToneContext = createContext<Tone | null>(null);

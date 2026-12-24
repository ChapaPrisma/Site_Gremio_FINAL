import type { SignMessage } from '@/components/led-sign';
import { fetchEvents, readCachedEvents } from '@/lib/agenda';
import { frequencyHolds } from '@/lib/bus-frequency';
import { fetchBusFrequencies, readCachedBusFrequencies } from '@/lib/buses';
import { daysBetween, upcoming, type CalendarEvent } from '@/lib/calendar';
import { fetchRestaurantHours, headline, readCachedRestaurantHours } from '@/lib/restaurants-now';

import { useCachedData, type CachedData } from './use-cached-data';
import { useSaoPauloNow } from './use-sao-paulo-now';

// As frases do letreiro do Início: o que vale agora. Enquanto um dado não chega, a frase dele diz
// onde olhar, e o letreiro nunca fica vazio.
export function useNowMessages(): SignMessage[] {
  const now = useSaoPauloNow();
  const restaurants = useCachedData(fetchRestaurantHours, readCachedRestaurantHours);
  const events = useCachedData(fetchEvents, readCachedEvents);
  const buses = useCachedData(fetchBusFrequencies, readCachedBusFrequencies);

  const dates = now && events.status === 'ready' ? upcoming(events.data, now.date).slice(0, 3) : [];
  // O intervalo vale em dia útil, dentro do horário dele: no resto, o letreiro só diz onde olhar.
  const weekday =
    now !== null && now.weekday >= 1 && now.weekday <= 5 && !isHoliday(events, now.date);
  const lines =
    weekday && buses.status === 'ready'
      ? buses.data.filter((bus) => bus.frequency && frequencyHolds(bus.frequency, now.minutes))
      : [];

  return [
    {
      key: 'menu',
      href: '/menu',
      text:
        now && restaurants.status === 'ready'
          ? headline(restaurants.data, now)
          : 'Bandejões: o cardápio da semana',
    },
    ...(dates.length > 0 && now
      ? dates.map((event) => ({
          key: `event-${event.id}`,
          href: '/agenda' as const,
          text: `${inDays(daysBetween(now.date, event.startsOn))}: ${event.title}`,
        }))
      : [{ key: 'agenda', href: '/agenda' as const, text: 'Agenda: matrícula, provas e eventos' }]),
    ...(lines.length > 0
      ? lines.map((bus) => ({
          key: bus.id,
          href: '/guide/buses' as const,
          text: `${bus.id.split('-')[0]} ${short(bus.frequency!)}`,
        }))
      : [{ key: 'buses', href: '/guide/buses' as const, text: 'Circulares: horários e paradas' }]),
    { key: 'rooms', href: '/guide/rooms', text: 'Salas livres agora' },
  ];
}

const isHoliday = (events: CachedData<CalendarEvent[]>, date: string) =>
  events.status === 'ready' &&
  events.data.some(
    (event) =>
      event.startsOn <= date &&
      event.endsOn >= date &&
      /feriado|sem aula|recesso/i.test(event.title),
  );

const inDays = (days: number) =>
  days <= 0 ? 'Acontecendo agora' : days === 1 ? 'Amanhã' : `Daqui a ${days} dias`;

// "A cada 8 a 12 min, das 7h às 20h" -> "a cada 8 a 12 min"
const short = (frequency: string) => {
  const [first] = frequency.split(',');
  return first[0].toLowerCase() + first.slice(1);
};

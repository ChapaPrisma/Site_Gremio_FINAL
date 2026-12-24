import { readCachedJson, writeCachedJson } from './cache';
import { todayInSaoPaulo } from './calendar';
import { supabase } from './supabase';
import { isClosedMeal } from './tray';

// Quais bandejões estão abertos agora e o que tem no prato, para o Início. Junta os horários de
// dias letivos (public.restaurant_hours, do site antigo, a conferir) com o cardápio de hoje
// (public.menus, da USP). Uma refeição só conta como aberta se a USP publicou o cardápio dela para
// hoje e não a marcou como fechada; o café da manhã segue o almoço.

export type Meal = 'breakfast' | 'lunch' | 'dinner';

export type OpeningHours = { weekday: number; meal: Meal; opensAt: string; closesAt: string };

export type TodayMenu = {
  date: string;
  meal: 'lunch' | 'dinner';
  items: string[];
  isClosed: boolean;
};

export type RestaurantHours = {
  id: number;
  name: string;
  hours: OpeningHours[];
  menus: TodayMenu[];
};

export type RestaurantNow = {
  id: number;
  name: string;
  open: boolean;
  // "Almoço até 14h", "Abre às 17h30 (jantar)", "Fechado por hoje".
  status: string;
  // O cardápio da refeição aberta agora ou da próxima de hoje; vazio se a USP não publicou.
  dish: string[];
};

// Uma refeição servida hoje, em minutos desde 0h, para a linha do tempo do Início.
export type MealSlot = { meal: Meal; opens: number; closes: number; dish: string[] };

export type SaoPauloNow = { date: string; weekday: number; minutes: number };

const mealNames: Record<Meal, string> = {
  breakfast: 'Café da manhã',
  lunch: 'Almoço',
  dinner: 'Jantar',
};

const cacheKey = 'restaurants:now';

type Row = {
  id: number;
  name: string;
  restaurant_hours: { weekday: number; meal: Meal; opens_at: string; closes_at: string }[];
  menus: { date: string; meal: 'lunch' | 'dinner'; items: string[]; is_closed: boolean }[];
};

export async function fetchRestaurantHours(): Promise<RestaurantHours[]> {
  const { data, error } = await supabase
    .from('restaurants')
    .select(
      'id, name, restaurant_hours(weekday, meal, opens_at, closes_at), menus(date, meal, items, is_closed)',
    )
    .eq('menus.date', todayInSaoPaulo())
    .order('position');
  if (error) throw error;

  const restaurants = (data as Row[]).map((row) => ({
    id: row.id,
    name: row.name,
    hours: row.restaurant_hours.map((h) => ({
      weekday: h.weekday,
      meal: h.meal,
      opensAt: h.opens_at,
      closesAt: h.closes_at,
    })),
    menus: row.menus.map((m) => ({
      date: m.date,
      meal: m.meal,
      items: m.items,
      isClosed: isClosedMeal(m.items, m.is_closed),
    })),
  }));
  await writeCachedJson(cacheKey, restaurants);
  return restaurants;
}

export function readCachedRestaurantHours(): Promise<RestaurantHours[] | null> {
  return readCachedJson<RestaurantHours[]>(cacheKey);
}

// Data, dia da semana (0 = domingo) e minutos desde 0h no fuso de São Paulo.
export function nowInSaoPaulo(now = new Date()): SaoPauloNow {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(part('weekday'));
  return {
    date: todayInSaoPaulo(now),
    weekday,
    minutes: Number(part('hour')) * 60 + Number(part('minute')),
  };
}

// "14:00:00" vira 840.
const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

// 840 vira "14h"; 1185, "19h45".
export function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
}

// As refeições de hoje, em ordem. Uma refeição só conta se a USP publicou o cardápio dela e não a
// marcou como fechada: sem cardápio, não dá para saber se o bandejão abriu (férias, recesso).
export function mealSlots(restaurant: RestaurantHours, now: SaoPauloNow): MealSlot[] {
  return restaurant.hours
    .filter((h) => h.weekday === now.weekday)
    .flatMap((h) => {
      const menu = menuOf(restaurant, now, h.meal);
      if (!menu || menu.isClosed) return [];
      return {
        meal: h.meal,
        opens: toMinutes(h.opensAt),
        closes: toMinutes(h.closesAt),
        dish: h.meal === 'breakfast' ? [] : menu.items,
      };
    })
    .sort((a, b) => a.opens - b.opens);
}

// O café da manhã não tem cardápio na USP: ele segue o almoço do mesmo dia.
const menuOf = (restaurant: RestaurantHours, now: SaoPauloNow, meal: Meal) =>
  restaurant.menus.find(
    (menu) => menu.date === now.date && menu.meal === (meal === 'breakfast' ? 'lunch' : meal),
  );

export function restaurantNow(restaurant: RestaurantHours, now: SaoPauloNow): RestaurantNow {
  const base = { id: restaurant.id, name: restaurant.name };
  if (!restaurant.hours.length) {
    return { ...base, open: false, status: 'Horário não cadastrado', dish: [] };
  }

  const slots = mealSlots(restaurant, now);
  const current = slots.find((s) => now.minutes >= s.opens && now.minutes < s.closes);
  if (current) {
    return {
      ...base,
      open: true,
      status: `${mealNames[current.meal]} até ${formatTime(current.closes)}`,
      dish: current.dish,
    };
  }
  const next = slots.find((s) => now.minutes < s.opens);
  if (next) {
    return {
      ...base,
      open: false,
      status: `Abre às ${formatTime(next.opens)} (${mealNames[next.meal].toLowerCase()})`,
      dish: next.dish,
    };
  }

  const today = restaurant.hours.filter((h) => h.weekday === now.weekday);
  let status = 'Fechado por hoje';
  if (!today.length) status = now.weekday === 0 ? 'Fechado aos domingos' : 'Fechado hoje';
  else if (!restaurant.menus.some((menu) => menu.date === now.date))
    status = 'Sem cardápio publicado hoje';
  else if (today.every((h) => menuOf(restaurant, now, h.meal)?.isClosed))
    status = 'Fechado hoje, segundo a USP';
  return { ...base, open: false, status, dish: [] };
}

// Os abertos primeiro, mantendo a ordem dos restaurantes.
export function restaurantsNow(restaurants: RestaurantHours[], now: SaoPauloNow): RestaurantNow[] {
  const list = restaurants.map((restaurant) => restaurantNow(restaurant, now));
  return [...list.filter((r) => r.open), ...list.filter((r) => !r.open)];
}

export const joinNames = (names: string[]) =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`;

// Uma frase com o que importa agora, para a abertura do Início.
export function headline(restaurants: RestaurantHours[], now: SaoPauloNow): string {
  const days = restaurants.map((r) => ({ name: r.name, slots: mealSlots(r, now) }));
  const open = days.flatMap(({ name, slots }) => {
    const slot = slots.find((s) => now.minutes >= s.opens && now.minutes < s.closes);
    return slot ? { name, meal: mealNames[slot.meal].toLowerCase(), closes: slot.closes } : [];
  });
  if (open.length) {
    const [{ meal, closes }] = open;
    const names = joinNames(open.map((item) => item.name));
    const until = open.every((item) => item.closes === closes) ? ` até ${formatTime(closes)}` : '';
    return open.length === 1
      ? `Bandejão aberto agora: ${names}, com ${meal}${until}.`
      : `${names} servem ${meal}${until}.`;
  }

  const coming = days.flatMap(({ name, slots }) => {
    const slot = slots.find((s) => s.opens > now.minutes);
    return slot ? { name, opens: slot.opens } : [];
  });
  if (coming.length) {
    const opens = Math.min(...coming.map((item) => item.opens));
    const names = coming.filter((item) => item.opens === opens).map((item) => item.name);
    return names.length === 1
      ? `O próximo bandejão abre às ${formatTime(opens)}: ${names[0]}.`
      : `Os próximos bandejões abrem às ${formatTime(opens)}: ${joinNames(names)}.`;
  }

  if (days.some(({ slots }) => slots.length)) return 'Os bandejões já fecharam por hoje.';
  return restaurants.some((r) => r.menus.some((menu) => menu.date === now.date))
    ? 'Nenhum bandejão abre hoje.'
    : 'A USP ainda não publicou o cardápio de hoje.';
}

import { readCachedJson, writeCachedJson } from './cache';
import { todayInSaoPaulo } from './calendar';
import { supabase } from './supabase';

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
      isClosed: m.is_closed,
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

// Uma refeição só conta como aberta se a USP publicou o cardápio dela para hoje e não a marcou
// como fechada: sem cardápio, não dá para saber se o bandejão abriu (férias, recesso). O café da
// manhã não tem cardápio na USP: ele segue o almoço do mesmo dia.
export function restaurantNow(restaurant: RestaurantHours, now: SaoPauloNow): RestaurantNow {
  const base = { id: restaurant.id, name: restaurant.name };
  if (!restaurant.hours.length) {
    return { ...base, open: false, status: 'Horário não cadastrado', dish: [] };
  }

  const menus = restaurant.menus.filter((menu) => menu.date === now.date);
  const menuOf = (meal: Meal) =>
    menus.find((menu) => menu.meal === (meal === 'breakfast' ? 'lunch' : meal));
  const served = (meal: Meal) => {
    const menu = menuOf(meal);
    return menu !== undefined && !menu.isClosed;
  };
  const dishOf = (meal: Meal) => (meal === 'breakfast' ? [] : (menuOf(meal)?.items ?? []));

  const today = restaurant.hours.filter((h) => h.weekday === now.weekday);
  const slots = today
    .filter((h) => served(h.meal))
    .map((h) => ({ meal: h.meal, opens: toMinutes(h.opensAt), closes: toMinutes(h.closesAt) }))
    .sort((a, b) => a.opens - b.opens);

  const current = slots.find((s) => now.minutes >= s.opens && now.minutes < s.closes);
  if (current) {
    return {
      ...base,
      open: true,
      status: `${mealNames[current.meal]} até ${formatTime(current.closes)}`,
      dish: dishOf(current.meal),
    };
  }
  const next = slots.find((s) => now.minutes < s.opens);
  if (next) {
    return {
      ...base,
      open: false,
      status: `Abre às ${formatTime(next.opens)} (${mealNames[next.meal].toLowerCase()})`,
      dish: dishOf(next.meal),
    };
  }

  let status = 'Fechado por hoje';
  if (!today.length) status = now.weekday === 0 ? 'Fechado aos domingos' : 'Fechado hoje';
  else if (!menus.length) status = 'Sem cardápio publicado hoje';
  else if (today.every((h) => menuOf(h.meal)?.isClosed)) status = 'Fechado hoje, segundo a USP';
  return { ...base, open: false, status, dish: [] };
}

// Os abertos primeiro, mantendo a ordem dos restaurantes.
export function restaurantsNow(restaurants: RestaurantHours[], now: SaoPauloNow): RestaurantNow[] {
  const list = restaurants.map((restaurant) => restaurantNow(restaurant, now));
  return [...list.filter((r) => r.open), ...list.filter((r) => !r.open)];
}

import { todayInSaoPaulo, weekdayOf } from './calendar';
import { readItem, writeItem } from './storage';
import { supabase } from './supabase';
import { isClosedMeal, plainNote } from './tray';

// Cardápio dos bandejões. Os dados chegam ao banco por uma busca agendada na USP
// (supabase/migrations/*_create_menus.sql); aqui só lemos as tabelas.

export type Meal = 'lunch' | 'dinner';

export type MealMenu = {
  meal: Meal;
  // Linhas do cardápio, na ordem da USP. Vazio quando fechado.
  items: string[];
  isClosed: boolean;
  calories: number | null;
  note: string | null;
  // Horário do bandejão nesse dia da semana (HH:MM:SS). null quando não está cadastrado.
  opens: string | null;
  closes: string | null;
};

export type RestaurantDay = {
  restaurantId: number;
  name: string;
  // Almoço antes do jantar. Vazio quando a USP não publicou nada para o dia.
  meals: MealMenu[];
  // Os recados da USP, um por linha.
  weekNote: string | null;
};

export type MenuDay = { date: string; restaurants: RestaurantDay[] };

export type WeekMenus = {
  // Dias com cardápio, de hoje em diante (AAAA-MM-DD), em ordem.
  days: MenuDay[];
  // Última busca bem-sucedida na USP, entre todos os restaurantes (ISO 8601).
  checkedAt: string | null;
};

const cacheKey = 'menus:week';
const mealOrder: Meal[] = ['lunch', 'dinner'];

type Row = {
  id: number;
  name: string;
  menu_checked_at: string | null;
  restaurant_hours: { weekday: number; meal: string; opens_at: string; closes_at: string }[];
  menus: {
    date: string;
    meal: Meal;
    items: string[];
    is_closed: boolean;
    calories: number | null;
    note: string | null;
    week_note: string | null;
  }[];
};

// Organiza as linhas do banco por dia e restaurante. Todo restaurante aparece em todo
// dia, mesmo sem cardápio publicado, para a tela poder dizer isso.
export function groupByDay(rows: Row[]): WeekMenus {
  const dates = [...new Set(rows.flatMap((row) => row.menus.map((menu) => menu.date)))].sort();
  const checked = rows.map((row) => row.menu_checked_at).filter((value) => value !== null);

  return {
    checkedAt: checked.length > 0 ? checked.sort().at(-1)! : null,
    days: dates.map((date) => ({
      date,
      restaurants: rows.map((row) => {
        const weekday = weekdayOf(date);
        const meals = row.menus
          .filter((menu) => menu.date === date)
          .sort((a, b) => mealOrder.indexOf(a.meal) - mealOrder.indexOf(b.meal));
        return {
          restaurantId: row.id,
          name: row.name,
          weekNote: plainNote(meals.find((menu) => menu.week_note)?.week_note),
          meals: meals.map((menu) => {
            const hours = row.restaurant_hours.find(
              (item) => item.weekday === weekday && item.meal === menu.meal,
            );
            return {
              meal: menu.meal,
              items: menu.items,
              isClosed: isClosedMeal(menu.items, menu.is_closed),
              calories: menu.calories,
              note: plainNote(menu.note),
              opens: hours?.opens_at ?? null,
              closes: hours?.closes_at ?? null,
            };
          }),
        };
      }),
    })),
  };
}

// Busca no banco o cardápio de hoje em diante e guarda uma cópia no aparelho.
export async function fetchWeekMenus(): Promise<WeekMenus> {
  const { data, error } = await supabase
    .from('restaurants')
    .select(
      'id, name, menu_checked_at, restaurant_hours(weekday, meal, opens_at, closes_at), menus(date, meal, items, is_closed, calories, note, week_note)',
    )
    .gte('menus.date', todayInSaoPaulo())
    .order('position');

  if (error) throw error;

  const week = groupByDay(data as Row[]);
  await writeItem(cacheKey, JSON.stringify(week));
  return week;
}

// A última cópia guardada, sem os dias que já passaram. Serve para abrir o cardápio
// na hora e para mostrar algo quando não há internet.
export async function readCachedWeekMenus(): Promise<WeekMenus | null> {
  const saved = await readItem(cacheKey);
  if (!saved) return null;
  try {
    const week = JSON.parse(saved) as WeekMenus;
    const today = todayInSaoPaulo();
    return { ...week, days: week.days.filter((day) => day.date >= today) };
  } catch {
    return null;
  }
}

export const mealNames: Record<Meal, string> = { lunch: 'Almoço', dinner: 'Jantar' };

// O cardápio da refeição, se o bandejão abre e a USP publicou os pratos.
export const openMeal = (restaurant: RestaurantDay, meal: Meal): MealMenu | undefined =>
  restaurant.meals.find((item) => item.meal === meal && !item.isClosed && item.items.length > 0);

export type NextMeal = { date: string; meal: Meal; restaurants: RestaurantDay[] };

// A primeira refeição servida depois de um dia, com os bandejões que a servem. Serve para apontar um
// caminho quando ninguém abre: férias, feriado, fim de semana.
export function nextMeal(days: MenuDay[], after: string): NextMeal | undefined {
  for (const { date, restaurants } of days) {
    if (date <= after) continue;
    for (const meal of mealOrder) {
      const serving = restaurants.filter((restaurant) => openMeal(restaurant, meal));
      if (serving.length > 0) return { date, meal, restaurants: serving };
    }
  }
  return undefined;
}

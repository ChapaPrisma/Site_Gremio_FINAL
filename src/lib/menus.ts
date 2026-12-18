import { readItem, writeItem } from './storage';
import { supabase } from './supabase';

// Cardápio dos bandejões. Os dados chegam ao banco por uma busca agendada na USP
// (supabase/migrations/*_create_menus.sql); aqui só lemos as tabelas.
// Fica fora das telas para que site e app, e a tela nova que virá com a identidade
// visual, usem a mesma lógica.

export type Meal = 'lunch' | 'dinner';

export type MealMenu = {
  meal: Meal;
  // Linhas do cardápio, na ordem da USP. Vazio quando fechado.
  items: string[];
  isClosed: boolean;
  calories: number | null;
  note: string | null;
};

export type RestaurantDay = {
  restaurantId: number;
  name: string;
  // Almoço antes do jantar. Vazio quando a USP não publicou nada para o dia.
  meals: MealMenu[];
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

// Hoje no fuso de São Paulo, como AAAA-MM-DD. O cardápio é do campus, não do aparelho.
export function todayInSaoPaulo(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now);
}

type Row = {
  id: number;
  name: string;
  menu_checked_at: string | null;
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
        const meals = row.menus
          .filter((menu) => menu.date === date)
          .sort((a, b) => mealOrder.indexOf(a.meal) - mealOrder.indexOf(b.meal));
        return {
          restaurantId: row.id,
          name: row.name,
          weekNote: meals.find((menu) => menu.week_note)?.week_note ?? null,
          meals: meals.map((menu) => ({
            meal: menu.meal,
            items: menu.items,
            isClosed: menu.is_closed,
            calories: menu.calories,
            note: menu.note,
          })),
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
      'id, name, menu_checked_at, menus(date, meal, items, is_closed, calories, note, week_note)',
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

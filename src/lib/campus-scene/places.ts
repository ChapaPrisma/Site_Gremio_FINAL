import type { LatLon } from '@/lib/campus-map';
import { bienio, poliBuildings } from '@/lib/poli-buildings';
import {
  mealSlots,
  restaurantNow,
  type RestaurantHours,
  type SaoPauloNow,
} from '@/lib/restaurants-now';

import type { SceneBuilding, SceneRestaurant } from './types';

// O que a tela "Campus em 3D" (src/app/guide/campus.tsx) destaca na maquete e no mapa.

// "Mecânica, Mecatrônica e Naval" vira "Mecânica", para a etiqueta caber.
const shorten = (name: string) => name.split(/, | e /)[0];

export const sceneBuildings: SceneBuilding[] = [
  { id: 'bienio', name: bienio.name, shortName: bienio.name, position: bienio.position },
  ...poliBuildings.map(({ id, name, position }) => ({
    id,
    name,
    shortName: shorten(name),
    position,
  })),
];

// Onde fica cada bandejão, pelo id de public.restaurants. As posições são as dos links "Como chegar"
// da página Bandejões do Guia, que vieram do site antigo e ainda não foram conferidas.
const restaurantPlaces: { id: number; name: string; position: LatLon }[] = [
  { id: 6, name: 'Central', position: [-23.55992, -46.72115] },
  { id: 8, name: 'Física', position: [-23.56074, -46.7356] },
  { id: 9, name: 'Químicas', position: [-23.56348, -46.7256] },
  { id: 7, name: 'Prefeitura', position: [-23.55905, -46.73953] },
];

/**
 * Os bandejões na hora dada, com as mesmas regras do Início (restaurants-now.ts). Sem horário ou
 * sem cardápio publicado, não dá para saber se abre: fica "unknown", e o status diz o que falta.
 */
export function sceneRestaurants(
  restaurants: readonly RestaurantHours[],
  now: SaoPauloNow,
): SceneRestaurant[] {
  return restaurantPlaces.map(({ id, name, position }) => {
    const place = { id: `restaurant-${id}`, name, position };
    const restaurant = restaurants.find((item) => item.id === id);
    if (!restaurant) return { ...place, state: 'unknown', status: 'Sem dado de horário' };
    const { open, status } = restaurantNow(restaurant, now);
    if (open) return { ...place, state: 'open', status };
    const known =
      mealSlots(restaurant, now).length > 0 ||
      restaurant.menus.some((menu) => menu.date === now.date) ||
      (restaurant.hours.length > 0 && !restaurant.hours.some((h) => h.weekday === now.weekday));
    return { ...place, state: known ? 'closed' : 'unknown', status };
  });
}

import type { LatLon } from '@/lib/campus-map';

// O que a maquete (src/components/campus-scene.web.tsx) e o mapa em 2D que a substitui no app
// (src/components/campus-scene.tsx) recebem da tela. Os ids são os da própria tela.

export type SceneBuilding = {
  id: string;
  name: string;
  // Nome curto, para a etiqueta: "Mecânica".
  shortName: string;
  position: LatLon;
};

// unknown: não há dado para dizer se está aberto.
export type RestaurantState = 'open' | 'closed' | 'unknown';

export type SceneRestaurant = {
  id: string;
  name: string;
  state: RestaurantState;
  // "Almoço até 14h", "Sem cardápio publicado hoje".
  status: string;
  position: LatLon;
};

export type SceneLine = {
  id: string;
  color: string;
  segments: readonly (readonly LatLon[])[];
};

// Para onde a maquete olha. Um objeto novo leva a câmera de novo, mesmo que o destino seja igual.
export type SceneFocus =
  // "line": o trajeto da linha escolhida.
  | { view: 'poli' | 'campus' | 'line' }
  // Um prédio ou um bandejão, pelo id.
  | { view: 'place'; id: string };

export type CampusSceneProps = {
  // O dia (AAAA-MM-DD) e a hora (minutos desde 0h) de São Paulo: mudam a luz.
  date: string;
  minutes: number;
  buildings: readonly SceneBuilding[];
  restaurants: readonly SceneRestaurant[];
  line: SceneLine | null;
  focus: SceneFocus;
  onFocusChange: (focus: SceneFocus) => void;
};

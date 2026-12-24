import { MinervaCrop } from './minerva';

// O painel de azulejos da abertura é da web (mosaic.web.tsx). No app fica a Minerva parada.
export function Mosaic() {
  return <MinervaCrop large />;
}

import type { LatLon } from './campus-map';

// Os empreendimentos do Grêmio no mapa do campus. Os três (Copiadora Politécnica, Lanchonete
// Triedro e Poliglota Idiomas) ficam juntos no prédio do Biênio, segundo o site antigo; por isso
// um marcador só. O texto de cada um está na página "servicos" do guia (public.pages).
// Ponto convertido do mapa do site antigo (assets/js/dados/servicos.js, pontoNoMapa), a conferir.
export const gremioServicesPoint: LatLon = [-23.55724, -46.73287];

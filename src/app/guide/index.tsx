import { Building } from '@/components/building';
import { NextDates } from '@/components/next-dates';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RestaurantsToday } from '@/components/restaurants-today';
import { SceneLinks, type SceneLink } from '@/components/scene-links';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { useCachedData } from '@/hooks/use-cached-data';
import { useSaoPauloNow } from '@/hooks/use-sao-paulo-now';
import { fetchEvents, readCachedEvents } from '@/lib/agenda';
import { fetchRestaurantHours, readCachedRestaurantHours } from '@/lib/restaurants-now';

// A área do aluno: o Prédio, com cada ferramenta num cômodo, o dia dos bandejões, as próximas datas e
// o que mais há para quem estuda aqui. A lista completa está na Busca.

const page: PageInfo = {
  title: 'Área do aluno',
  description:
    'Para quem estuda na Poli: bandejões, salas livres, circulares, disciplinas, agenda, grupos de extensão, Atlética e manual do bixo.',
};

export const generateMetadata = () => pageMetadata(page);

// O que não cabe no Prédio: as páginas para ler e as ferramentas de uma vez só.
const arriving: SceneLink[] = [
  {
    href: '/guide/first-steps',
    scene: 'hallway',
    title: 'Manual do bixo',
    text: 'Os primeiros passos, para ir marcando.',
  },
  {
    href: '/guide/ingressante',
    scene: 'card',
    title: 'Guia do ingressante',
    text: 'Matrícula, BUSP, bolsas, bandejão, como achar a sala.',
  },
  {
    href: '/guide/semana-de-recepcao',
    scene: 'party',
    title: 'Semana de Recepção',
    text: 'O que acontece na sua primeira semana.',
  },
  {
    href: '/guide/cursos',
    scene: 'library',
    title: 'Cursos e CAs',
    text: 'As engenharias da Poli e o centro acadêmico de cada uma.',
  },
  {
    href: '/guide/buildings',
    scene: 'campus',
    title: 'Onde fica cada engenharia',
    text: 'O prédio de cada curso e a caminhada até ele.',
  },
];
const beyond: SceneLink[] = [
  {
    href: '/guide/tradicoes',
    scene: 'party',
    title: 'Tradições',
    text: 'BichUSP, InterUSP, IntegraPoli e a história de cada uma.',
  },
  {
    href: '/guide/minerva',
    scene: 'stage',
    title: 'Minerva',
    text: 'As Aulas Magnas e as grandes palestras.',
  },
  {
    href: '/guide/festas-esportes-cultura',
    scene: 'stalls',
    title: 'Festas, esportes e cultura',
    text: 'O que acontece na Poli fora da sala.',
  },
];

export default function GuideScreen() {
  const now = useSaoPauloNow();
  const restaurants = useCachedData(fetchRestaurantHours, readCachedRestaurantHours);
  const events = useCachedData(fetchEvents, readCachedEvents);

  return (
    <Screen hero={<Building restaurants={restaurants} events={events} />}>
      <PageHead title={page.title} />
      <RestaurantsToday state={restaurants} now={now} />
      <NextDates state={events} today={now?.date} />
      <Section title="Está chegando agora?">
        <SceneLinks items={arriving} />
      </Section>
      <Section title="Além da aula" tight>
        <SceneLinks items={beyond} />
        <TextLink href="/guide/search" type="strong">
          Ver tudo o que há no site
        </TextLink>
      </Section>
    </Screen>
  );
}

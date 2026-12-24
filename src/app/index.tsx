import type { Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { cook, queue } from '@/art/people';
import { Art } from '@/components/art';
import { DataStatus } from '@/components/data-status';
import { MealTimeline } from '@/components/meal-timeline';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { PageList, type PageListItem } from '@/components/page-list';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useCachedData, type CachedData } from '@/hooks/use-cached-data';
import { fetchEvents, readCachedEvents } from '@/lib/agenda';
import { fetchBusFrequencies, readCachedBusFrequencies } from '@/lib/buses';
import { rangeLabel, upcoming } from '@/lib/calendar';
import { activeNotices, fetchNotices, readCachedNotices, type Notice } from '@/lib/notices';
import {
  fetchRestaurantHours,
  headline,
  mealSlots,
  nowInSaoPaulo,
  readCachedRestaurantHours,
  type RestaurantHours,
  type SaoPauloNow,
} from '@/lib/restaurants-now';
import { webClass } from '@/lib/web-class';

// O Início responde "o que serve agora": os bandejões abertos, os ônibus, as próximas datas e os
// avisos. Depois, as ferramentas que não estão na navegação. A lógica está em src/lib/
// (restaurants-now.ts, calendar.ts, notices.ts, buses.ts).

const page: PageInfo = {
  description:
    'O Grêmio Politécnico representa os alunos da Escola Politécnica da USP. Bandejões abertos agora, próximas datas, circulares e guia do aluno.',
};

export const generateMetadata = () => pageMetadata(page);

// Atalhos para as ferramentas que não estão nas abas. Uma linha por ferramenta, em ordem de uso;
// para acrescentar uma, acrescente uma linha.
const shortcuts: PageListItem[] = [
  {
    key: 'rooms',
    href: '/guide/rooms',
    title: 'Salas e grade',
    description: 'Salas livres agora, a sala de cada turma e um montador de grade.',
  },
  {
    key: 'buses',
    href: '/guide/buses',
    title: 'Circulares',
    description: 'Os ônibus que entram no campus, no mapa e ao vivo.',
  },
  {
    key: 'disciplines',
    href: '/guide/disciplines',
    title: 'Disciplinas',
    description: 'Créditos, ementa e avaliação, e o 1º semestre de cada curso.',
  },
  {
    key: 'extension-groups',
    href: '/guide/extension-groups',
    title: 'Grupos de extensão e coletivos',
    description: 'Todos os grupos da Poli, por área, com o site e as redes de cada um.',
  },
  {
    key: 'first-steps',
    href: '/guide/first-steps',
    title: 'Manual do bixo',
    description: 'Os primeiros passos de quem acabou de entrar na Poli.',
  },
  {
    key: 'demands',
    href: '/guide/demands',
    title: 'Demandas',
    description: 'Mande ao Grêmio uma proposta, uma demanda ou uma denúncia.',
  },
  {
    key: 'problems',
    href: '/guide/problems',
    title: 'Mapa de problemas',
    description: 'Os problemas do campus registrados no mapa.',
  },
  {
    key: 'transparency',
    href: '/guide/transparency',
    title: 'Transparência',
    description: 'As receitas e despesas do Grêmio, mês a mês.',
  },
  {
    key: 'projects',
    href: '/guide/projects',
    title: 'Projetos com grupos e empresas',
    description: 'O que o Grêmio faz com grupos e empresas, com prazo e andamento.',
  },
];

export default function HomeScreen() {
  // Atualiza a cada minuto: o bandejão que fecha às 14h deixa de aparecer como aberto às 14h.
  const [now, setNow] = useState(() => nowInSaoPaulo());
  useEffect(() => {
    const timer = setInterval(() => setNow(nowInSaoPaulo()), 60_000);
    return () => clearInterval(timer);
  }, []);
  // A chave é o dia: na virada da meia-noite a tela recomeça e busca o cardápio do dia novo.
  return <Home key={now.date} now={now} />;
}

function Home({ now }: { now: SaoPauloNow }) {
  const restaurants = useCachedData(fetchRestaurantHours, readCachedRestaurantHours);

  return (
    <Screen
      hero={
        <>
          <ThemedText
            type="title"
            role="heading"
            aria-level={1}
            style={[styles.title, webClass('hero-title')]}>
            {'Grêmio\nPolitécnico'}
          </ThemedText>
          <ThemedText type="lead" style={[styles.headline, webClass('hero-text')]}>
            {restaurants.status === 'ready'
              ? headline(restaurants.data, now)
              : 'Bandejões, circulares, datas, salas e disciplinas da Poli.'}
          </ThemedText>
        </>
      }>
      <PageHead />
      <Notices />
      <Restaurants state={restaurants} now={now} />
      <NextDates today={now.date} />
      <Section title="O que dá para fazer aqui" split>
        <PageList items={shortcuts} />
      </Section>
    </Screen>
  );
}

// Avisos do Grêmio que ainda valem. Sem nenhum, a seção não aparece.
function Notices() {
  const state = useCachedData(fetchNotices, readCachedNotices);
  const notices = state.status === 'ready' ? activeNotices(state.data) : [];
  if (!notices.length) return null;

  return (
    <Section tone="ice" title="Avisos" split>
      {notices.map((notice) => (
        <NoticeItem key={notice.id} notice={notice} />
      ))}
    </Section>
  );
}

function NoticeItem({ notice }: { notice: Notice }) {
  return (
    <View style={styles.notice}>
      <ThemedText type="heading" role="heading" aria-level={3}>
        {notice.title}
      </ThemedText>
      {notice.body && <ThemedText>{notice.body}</ThemedText>}
      {notice.linkUrl && (
        <TextLink href={notice.linkUrl as Href} type="strong">
          Mais informações
        </TextLink>
      )}
    </View>
  );
}

function Restaurants({ state, now }: { state: CachedData<RestaurantHours[]>; now: SaoPauloNow }) {
  const restaurants = state.status === 'ready' ? state.data : [];
  const serving = restaurants.some((restaurant) => mealSlots(restaurant, now).length > 0);

  return (
    <Section title="Bandejões agora">
      <DataStatus
        state={state}
        error="Não foi possível carregar os bandejões. Tente de novo mais tarde."
        offline="Sem conexão: mostrando os horários salvos neste aparelho."
      />
      {restaurants.length > 0 && <MealTimeline restaurants={restaurants} now={now} />}
      <View style={[styles.below, webClass('home-below')]}>
        <View style={styles.notes}>
          <Buses />
          <ThemedText type="small" themeColor="textSecondary">
            Horários de dias letivos [A CONFERIR: horários do site antigo]. Em feriados e férias,
            vale o que a USP publica. A semana inteira está no{' '}
            <TextLink href="/menu">Cardápio</TextLink>.
          </ThemedText>
        </View>
        {/* A fila anda em cima da faixa amarela de baixo. Num dia sem bandejão, só a cozinheira. */}
        {state.status === 'ready' && (
          <Art
            svg={serving ? line : cook}
            style={serving ? [styles.queue, webClass('home-queue')] : styles.cook}
          />
        )}
      </View>
    </Section>
  );
}

const line = queue();

// De quanto em quanto tempo passam os circulares dos dias úteis.
function Buses() {
  const state = useCachedData(fetchBusFrequencies, readCachedBusFrequencies);
  const lines = state.status === 'ready' ? state.data.filter((bus) => bus.frequency) : [];
  if (!lines.length) return null;
  return (
    <View style={styles.buses}>
      <ThemedText type="heading" role="heading" aria-level={3}>
        Circulares de segunda a sexta
      </ThemedText>
      <View role="list" style={styles.busList}>
        {lines.map((bus) => (
          <ThemedText key={bus.id} role="listitem">
            <ThemedText type="bold" themeColor="heading">
              {bus.id.split('-')[0]}
            </ThemedText>{' '}
            {interval(bus.frequency!)}
          </ThemedText>
        ))}
      </View>
      <TextLink href="/guide/buses" type="strong">
        Ver os ônibus no mapa
      </TextLink>
    </View>
  );
}

// "A cada 8 a 12 min, das 7h às 20h" -> "a cada 8 a 12 min"
const interval = (frequency: string) => {
  const short = frequency.split(',')[0];
  return short[0].toLowerCase() + short.slice(1);
};

function NextDates({ today }: { today: string }) {
  const state = useCachedData(fetchEvents, readCachedEvents);
  const events = state.status === 'ready' ? upcoming(state.data, today).slice(0, 5) : [];

  return (
    <Section
      tone="yellow"
      title="Próximas datas"
      split
      aside={
        <TextLink href="/agenda" type="strong">
          Abrir a agenda
        </TextLink>
      }>
      <DataStatus
        state={state}
        error="Não foi possível carregar as datas. Tente de novo mais tarde."
      />
      {state.status === 'ready' && events.length === 0 && (
        <ThemedText>Nenhuma data cadastrada daqui para a frente.</ThemedText>
      )}
      {events.length > 0 && (
        <View role="list" style={styles.dates}>
          {events.map((event) => (
            <View key={event.id} role="listitem" style={styles.date}>
              <ThemedText type="heading" style={styles.when}>
                {rangeLabel(event)}
              </ThemedText>
              <ThemedText style={styles.what}>{event.title}</ThemedText>
            </View>
          ))}
        </View>
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  title: process.env.EXPO_OS === 'web' ? {} : { fontSize: 50, lineHeight: 50 },
  headline: {
    minHeight: 56,
  },
  notice: {
    gap: Spacing.one,
  },
  below: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    columnGap: Spacing.five,
    rowGap: Spacing.four,
    marginTop: Spacing.three,
    marginBottom: -44,
  },
  notes: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 420,
    maxWidth: 620,
    gap: Spacing.four,
    paddingBottom: 38,
  },
  buses: {
    gap: Spacing.one,
  },
  busList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 28,
  },
  queue: {
    width: '100%',
    maxWidth: 440,
    aspectRatio: 440 / 112,
  },
  cook: {
    width: 108,
    height: 139,
  },
  dates: {
    gap: Spacing.three,
  },
  date: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.four,
  },
  when: {
    flexBasis: 230,
  },
  what: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 260,
    fontSize: 19,
  },
});

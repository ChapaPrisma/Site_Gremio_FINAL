import { Link, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { PageList, type PageListItem } from '@/components/page-list';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { fetchEvents, readCachedEvents } from '@/lib/agenda';
import { rangeLabel, upcoming } from '@/lib/calendar';
import { activeNotices, fetchNotices, readCachedNotices, type Notice } from '@/lib/notices';
import {
  fetchRestaurantHours,
  nowInSaoPaulo,
  readCachedRestaurantHours,
  restaurantsNow,
  type SaoPauloNow,
} from '@/lib/restaurants-now';

// Tela provisória: um resumo do que serve agora (bandejões abertos e o prato, as próximas datas
// da Agenda, avisos do Grêmio) e os atalhos para as ferramentas. A lógica está em src/lib/
// (restaurants-now.ts, calendar.ts, notices.ts).

const page: PageInfo = {
  description:
    'O Grêmio Politécnico representa os alunos da Escola Politécnica da USP. Bandejões abertos agora, próximas datas, Fujas, circulares e guia do aluno.',
};

export const generateMetadata = () => pageMetadata(page);

// Atalhos para as ferramentas que não estão nas abas. Uma linha por ferramenta, em ordem de uso;
// para acrescentar uma, acrescente uma linha.
const shortcuts: PageListItem[] = [
  {
    key: 'buses',
    href: '/guide/buses',
    title: 'Circulares',
    description: 'Os ônibus que entram no campus, no mapa e ao vivo.',
  },
  {
    key: 'rooms',
    href: '/guide/rooms',
    title: 'Salas e grade',
    description: 'Salas livres agora, a sala de cada turma e um montador de grade.',
  },
  {
    key: 'disciplines',
    href: '/guide/disciplines',
    title: 'Disciplinas',
    description:
      'A ficha de cada disciplina, com créditos, ementa e avaliação, e o 1º semestre de cada curso.',
  },
  {
    key: 'first-steps',
    href: '/guide/first-steps',
    title: 'Manual do bixo',
    description: 'Os primeiros passos de quem acabou de entrar na Poli.',
  },
  {
    key: 'extension-groups',
    href: '/guide/extension-groups',
    title: 'Grupos de extensão e coletivos',
    description: 'Todos os grupos da Poli, por área, com o site e as redes de cada um.',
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
    description: 'O que o Grêmio faz com grupos de extensão e empresas, com prazo e andamento.',
  },
];

export default function HomeScreen() {
  return (
    <Screen>
      <PageHead />
      <ThemedText type="title" role="heading" aria-level={1}>
        Site do Grêmio Politécnico
      </ThemedText>
      <ThemedText>
        O Grêmio Politécnico representa os alunos da Escola Politécnica da USP. Este site está em
        construção; o mesmo código gera os apps de iOS e Android, que virão depois.
      </ThemedText>

      <Notices />
      <RestaurantsNow />
      <NextDates />

      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Ferramentas
      </ThemedText>
      <PageList items={shortcuts} />
    </Screen>
  );
}

// Avisos do Grêmio que ainda valem. Sem nenhum, a seção não aparece.
function Notices() {
  const state = useCachedData(fetchNotices, readCachedNotices);
  const notices = state.status === 'ready' ? activeNotices(state.data) : [];
  if (!notices.length) return null;

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Avisos
      </ThemedText>
      {notices.map((notice) => (
        <NoticeItem key={notice.id} notice={notice} />
      ))}
    </View>
  );
}

function NoticeItem({ notice }: { notice: Notice }) {
  return (
    <ThemedView type="backgroundElement" style={styles.notice}>
      <ThemedText type="smallBold" role="heading" aria-level={3}>
        {notice.title}
      </ThemedText>
      {notice.body && <ThemedText>{notice.body}</ThemedText>}
      {notice.linkUrl && (
        <Link
          href={notice.linkUrl as Href}
          target={notice.linkUrl.startsWith('https://') ? '_blank' : undefined}>
          <ThemedText type="linkPrimary">Mais informações</ThemedText>
        </Link>
      )}
    </ThemedView>
  );
}

function RestaurantsNow() {
  // Atualiza a cada minuto: o bandejão que fecha às 14h some da lista de abertos às 14h.
  const [now, setNow] = useState(() => nowInSaoPaulo());
  useEffect(() => {
    const timer = setInterval(() => setNow(nowInSaoPaulo()), 60_000);
    return () => clearInterval(timer);
  }, []);
  // A chave é o dia: na virada da meia-noite a seção recomeça e busca o cardápio do dia novo.
  return <RestaurantsToday key={now.date} now={now} />;
}

function RestaurantsToday({ now }: { now: SaoPauloNow }) {
  const state = useCachedData(fetchRestaurantHours, readCachedRestaurantHours);
  const restaurants = state.status === 'ready' ? restaurantsNow(state.data, now) : [];

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Bandejões agora
      </ThemedText>
      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar os bandejões. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando os horários salvos neste aparelho.
        </ThemedText>
      )}
      {restaurants.length > 0 && (
        <View role="list" style={styles.list}>
          {restaurants.map((restaurant) => (
            <View key={restaurant.id} role="listitem" style={styles.item}>
              <ThemedText>
                <ThemedText type="smallBold">{restaurant.name}: </ThemedText>
                {restaurant.status}
              </ThemedText>
              {restaurant.dish.length > 0 && (
                <ThemedText type="small" themeColor="textSecondary">
                  {restaurant.dish.join(' · ')}
                </ThemedText>
              )}
            </View>
          ))}
        </View>
      )}
      <ThemedText type="small" themeColor="textSecondary">
        Horários de dias letivos [A CONFERIR: horários do site antigo]. Em feriados e férias, vale o
        que a USP publica no cardápio. A semana inteira está no{' '}
        <Link href="/menu">
          <ThemedText type="linkPrimary">Cardápio</ThemedText>
        </Link>
        .
      </ThemedText>
    </View>
  );
}

function NextDates() {
  const state = useCachedData(fetchEvents, readCachedEvents);
  const events =
    state.status === 'ready' ? upcoming(state.data, nowInSaoPaulo().date).slice(0, 3) : [];

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Próximas datas
      </ThemedText>
      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar as datas. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && events.length === 0 && (
        <ThemedText>Nenhuma data cadastrada daqui para a frente.</ThemedText>
      )}
      {events.length > 0 && (
        <View role="list" style={styles.list}>
          {events.map((event) => (
            <View key={event.id} role="listitem" style={styles.item}>
              <ThemedText>
                <ThemedText type="smallBold">{rangeLabel(event)}: </ThemedText>
                {event.title}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {event.track}
              </ThemedText>
            </View>
          ))}
        </View>
      )}
      <ThemedText type="small" themeColor="textSecondary">
        Todas as datas, com filtro e calendário para baixar, estão na{' '}
        <Link href="/agenda">
          <ThemedText type="linkPrimary">Agenda</ThemedText>
        </Link>
        .
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
  },
  list: {
    gap: Spacing.two,
  },
  item: {
    gap: Spacing.half,
  },
  notice: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.one,
  },
});

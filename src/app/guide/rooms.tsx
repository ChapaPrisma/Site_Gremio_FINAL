import { Link, router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Builder } from '@/components/rooms/builder';
import { ClassSearch } from '@/components/rooms/class-search';
import { FreeRooms } from '@/components/rooms/free-rooms';
import { MyTimetable } from '@/components/rooms/my-timetable';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { todayInSaoPaulo } from '@/lib/calendar';
import { fetchRoomsData, readCachedRoomsData, readMyTimetable, saveMyTimetable } from '@/lib/rooms';
import { periodOf } from '@/lib/schedule-builder';
import {
  buildSubjects,
  decodeTimetable,
  minuteInSaoPaulo,
  periodsOf,
  type Room,
} from '@/lib/timetable';

// Tela provisória: mostra tudo o que o backend entrega, sem identidade visual. Os dados estão em
// src/lib/rooms.ts e a lógica em src/lib/timetable.ts e src/lib/schedule-builder.ts; quando o
// design chegar, só esta tela e os componentes de src/components/rooms/ mudam.

const page: PageInfo = {
  title: 'Salas e grade',
  description:
    'Salas da Poli livres agora, por prédio, a sala de cada turma, um montador de grade sem choque de horário e a sua grade, com dados do USPolis e do JupiterWeb.',
};

export const generateMetadata = () => pageMetadata(page);

type Tab = 'free' | 'search' | 'builder' | 'timetable';

const tabs: { key: Tab; label: string }[] = [
  { key: 'free', label: 'Salas livres' },
  { key: 'search', label: 'Onde é a minha aula' },
  { key: 'builder', label: 'Montador de grade' },
  { key: 'timetable', label: 'Minha grade' },
];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  });

export default function RoomsScreen() {
  const params = useLocalSearchParams<{ grade?: string }>();
  const state = useCachedData(fetchRoomsData, readCachedRoomsData);
  const [shared, setShared] = useState<string[] | null>(() => {
    const keys = decodeTimetable(params.grade);
    return keys.length > 0 ? keys : null;
  });
  const [tab, setTab] = useState<Tab>(shared ? 'timetable' : 'free');
  const [mine, setMine] = useState<string[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [period, setPeriod] = useState<string | null>(null);

  useEffect(() => {
    readMyTimetable().then(setMine);
    // A tela pode ficar aberta: "agora" anda a cada minuto.
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const data = state.status === 'ready' ? state.data : null;
  const periods = useMemo(
    () => periodsOf((data?.sections ?? []).map((section) => section.code)),
    [data],
  );
  // O semestre que o USPolis cobre (o das aulas que estão acontecendo), o mais novo das salas.
  const roomsPeriod = useMemo(
    () => periodsOf((data?.classRooms ?? []).map((item) => item.classCode)).at(-1)?.key ?? null,
    [data],
  );
  const timetableKeys = shared ?? mine;
  // O semestre aberto, a não ser que a pessoa escolha outro: em "Onde é a minha aula", o do
  // USPolis; na Minha grade, o das turmas dela; no montador, o mais novo (o da próxima matrícula).
  const defaultPeriod =
    (tab === 'search' && roomsPeriod) ||
    (tab === 'timetable' &&
      timetableKeys.length > 0 &&
      periodOf(timetableKeys[0].split('|')[1] ?? '')?.key) ||
    periods.at(-1)?.key ||
    null;
  const activePeriod =
    period && periods.some((item) => item.key === period)
      ? period
      : defaultPeriod && periods.some((item) => item.key === defaultPeriod)
        ? defaultPeriod
        : (periods.at(-1)?.key ?? null);
  const names = useMemo(() => new Map(Object.entries(data?.disciplineNames ?? {})), [data]);
  const subjects = useMemo(
    () => buildSubjects(data?.sections ?? [], data?.classRooms ?? [], names, activePeriod),
    [data, names, activePeriod],
  );
  const rooms = useMemo(
    () => new Map<number, Room>((data?.rooms ?? []).map((room) => [room.id, room])),
    [data],
  );

  function updateMine(keys: string[]) {
    setMine(keys);
    saveMyTimetable(keys);
  }

  function toggle(key: string) {
    if (shared) leaveShared();
    updateMine(mine.includes(key) ? mine.filter((item) => item !== key) : [...mine, key]);
  }

  function leaveShared() {
    setShared(null);
    router.setParams({ grade: undefined });
  }

  const today = todayInSaoPaulo(now);
  const weekday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
  const currentPeriod = periods.find((item) => item.key === activePeriod);

  return (
    <Screen>
      <PageHead title={page.title} />
      <Link href="/guide">
        <ThemedText type="linkPrimary">← Guia</ThemedText>
      </Link>
      <ThemedText type="title" role="heading" aria-level={1}>
        Salas e grade
      </ThemedText>
      <ThemedText>
        Salas livres agora, a sala de cada turma e um montador de grade, com dados do USPolis e do
        JupiterWeb.
      </ThemedText>

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar as salas. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando os dados salvos neste aparelho.
        </ThemedText>
      )}

      {data && (
        <>
          <View style={styles.chips} role="tablist" aria-label="Seções">
            {tabs.map((item) => (
              <Chip
                key={item.key}
                role="tab"
                selected={tab === item.key}
                onPress={() => setTab(item.key)}>
                {item.key === 'timetable' && !shared && mine.length > 0
                  ? `${item.label} (${mine.length})`
                  : item.label}
              </Chip>
            ))}
          </View>

          {tab !== 'free' && periods.length > 1 && (
            <View style={styles.chips} role="radiogroup" aria-label="Semestre">
              {periods.map((item) => (
                <Chip
                  key={item.key}
                  role="radio"
                  selected={item.key === activePeriod}
                  onPress={() => setPeriod(item.key)}>
                  {item.term}º semestre de {item.year}
                </Chip>
              ))}
            </View>
          )}

          <View
            role="tabpanel"
            aria-label={tabs.find((item) => item.key === tab)?.label}
            style={styles.panel}>
            {tab === 'free' && (
              <FreeRooms
                data={data}
                today={today}
                minute={minuteInSaoPaulo(now)}
                weekday={weekday}
                now={now.getTime()}
              />
            )}
            {tab !== 'free' && subjects.size === 0 && (
              <ThemedText>
                As turmas ainda não chegaram do JupiterWeb. A busca roda de madrugada.
              </ThemedText>
            )}
            {tab === 'search' && subjects.size > 0 && (
              <ClassSearch
                subjects={subjects}
                rooms={rooms}
                timetable={shared ? [] : mine}
                onToggle={toggle}
              />
            )}
            {tab === 'builder' && subjects.size > 0 && (
              <Builder
                subjects={subjects}
                rooms={rooms}
                onUse={(codes, keys) => {
                  if (shared) leaveShared();
                  updateMine([
                    ...mine.filter((key) => !codes.includes(key.split('|')[0])),
                    ...keys,
                  ]);
                }}
              />
            )}
            {tab === 'timetable' && (
              <MyTimetable
                keys={timetableKeys}
                shared={shared !== null}
                subjects={subjects}
                rooms={rooms}
                today={today}
                onRemove={(key) => updateMine(mine.filter((item) => item !== key))}
                onClear={() => updateMine([])}
                onAdoptShared={() => {
                  updateMine(shared ?? []);
                  leaveShared();
                }}
                onLeaveShared={leaveShared}
              />
            )}
          </View>

          <View style={styles.sources}>
            <ThemedText type="smallBold" role="heading" aria-level={2}>
              De onde vêm os dados
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Salas, ocupação e a sala de cada aula:{' '}
              <Link href={'https://www.uspolis.com.br/public/allocations' as Href}>
                <ThemedText type="small" style={styles.link}>
                  USPolis
                </ThemedText>
              </Link>
              , o sistema de alocação de salas da Poli, consultado no máximo uma vez por hora
              {data.uspolisCheckedAt
                ? ` (última consulta em ${formatDate(data.uspolisCheckedAt)})`
                : ''}
              .
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Turmas, horários e vagas: páginas públicas de turmas do JupiterWeb
              {currentPeriod ? `, ${currentPeriod.term}º semestre de ${currentPeriod.year}` : ''}
              {data.jupiterCheckedAt
                ? ` (última consulta em ${formatDate(data.jupiterCheckedAt)})`
                : ''}
              . As páginas são lidas de madrugada, aos poucos: as disciplinas com turma, em geral a
              cada 3 dias. A ideia do montador e o caminho até as turmas vêm do{' '}
              <Link href={'https://github.com/matrusp/matrusp' as Href}>
                <ThemedText type="small" style={styles.link}>
                  MatrUSP
                </ThemedText>
              </Link>
              .
            </ThemedText>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  panel: {
    gap: Spacing.three,
  },
  sources: {
    gap: Spacing.two,
    marginTop: Spacing.four,
  },
  link: {
    textDecorationLine: 'underline',
  },
});

import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { StyleSheet, View, type ViewInstance } from 'react-native';

import { Chip, ChipGroup } from '@/components/chip';
import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { ClassSearch } from '@/components/rooms/class-search';
import { FreeRooms } from '@/components/rooms/free-rooms';
import { MyTimetable } from '@/components/rooms/my-timetable';
import { Planner } from '@/components/rooms/planner';
import { Screen, type ScreenScroll } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { MaxTextWidth, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { todayInSaoPaulo } from '@/lib/calendar';
import {
  fetchRoomsData,
  readCachedRoomsData,
  readMyTimetable,
  saveMyTimetable,
  type RoomsData,
} from '@/lib/rooms';
import type { Period } from '@/lib/schedule-builder';
import { scrollToView } from '@/lib/scroll-to-view';
import {
  buildSubjects,
  decodeTimetable,
  minuteInSaoPaulo,
  periodsOf,
  type Room,
} from '@/lib/timetable';

// Tudo numa página só, como no site antigo: salas livres, onde é a aula, montador e Minha grade
// (src/components/rooms/). Os dados estão em src/lib/rooms.ts e a lógica em src/lib/timetable.ts e
// src/lib/schedule-builder.ts.

const page: PageInfo = {
  title: 'Salas e grade',
  description:
    'Salas da Poli livres agora, por prédio, a sala de cada turma, um montador de grade sem choque de horário e a sua grade, com dados do USPolis e do JupiterWeb.',
};

export const generateMetadata = () => pageMetadata(page);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  });

// As turmas do semestre escolhido. Sem escolha, vale o semestre de `preferred`.
function usePeriodSubjects(data: RoomsData | null, preferred: string | null) {
  const [chosen, setChosen] = useState<string | null>(null);
  const periods = useMemo(
    () => periodsOf((data?.sections ?? []).map((section) => section.code)),
    [data],
  );
  const period =
    periods.find((item) => item.key === chosen) ??
    periods.find((item) => item.key === preferred) ??
    periods.at(-1) ??
    null;
  const key = period?.key ?? null;
  const subjects = useMemo(() => subjectsOf(data, key), [data, key]);
  return { periods, period, subjects, choose: setChosen };
}

const subjectsOf = (data: RoomsData | null, period: string | null) =>
  buildSubjects(
    data?.sections ?? [],
    data?.classRooms ?? [],
    new Map(Object.entries(data?.disciplineNames ?? {})),
    period,
  );

export default function RoomsScreen() {
  const params = useLocalSearchParams<{ grade?: string }>();
  const state = useCachedData(fetchRoomsData, readCachedRoomsData);
  const [shared, setShared] = useState<string[] | null>(() => {
    const keys = decodeTimetable(params.grade);
    return keys.length > 0 ? keys : null;
  });
  const [mine, setMine] = useState<string[]>([]);
  const [now, setNow] = useState(() => new Date());
  const scroll = useRef<ScreenScroll>(null);
  const search = useRef<ViewInstance>(null);
  const planner = useRef<ViewInstance>(null);
  const timetable = useRef<ViewInstance>(null);

  useEffect(() => {
    readMyTimetable().then(setMine);
    // A tela pode ficar aberta: "agora" anda a cada minuto.
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const data = state.status === 'ready' ? state.data : null;
  const rooms = useMemo(
    () => new Map<number, Room>((data?.rooms ?? []).map((room) => [room.id, room])),
    [data],
  );
  // O semestre que o USPolis cobre é o das aulas que estão acontecendo: a busca abre nele. O
  // montador abre no mais novo, o da próxima matrícula. A Minha grade aceita turmas de qualquer um.
  const roomsPeriod = useMemo(
    () => periodsOf((data?.classRooms ?? []).map((item) => item.classCode)).at(-1)?.key ?? null,
    [data],
  );
  const current = usePeriodSubjects(data, roomsPeriod);
  const next = usePeriodSubjects(data, null);
  const allSubjects = useMemo(() => subjectsOf(data, null), [data]);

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

  const goTo = (section: RefObject<ViewInstance | null>) => () => {
    if (scroll.current && section.current) scrollToView(scroll.current, section.current, 'start');
  };

  const timetableSection = data && (
    <View ref={timetable}>
      <Section tone="lilac" title="Minha grade">
        <MyTimetable
          keys={shared ?? mine}
          shared={shared !== null}
          subjects={allSubjects}
          rooms={rooms}
          today={todayInSaoPaulo(now)}
          onRemove={(key) => updateMine(mine.filter((item) => item !== key))}
          onClear={() => updateMine([])}
          onAdoptShared={() => {
            updateMine(shared ?? []);
            leaveShared();
          }}
          onLeaveShared={leaveShared}
        />
      </Section>
    </View>
  );

  return (
    <Screen
      title="Salas e grade"
      back={{ href: '/guide', label: 'Aluno' }}
      cover="classroom"
      scrollRef={scroll}>
      <PageHead title={page.title} />
      <Section>
        <ThemedText type="lead" style={styles.text}>
          Quais salas da Poli estão livres, onde é a sua aula e a sua grade com as salas certas.
        </ThemedText>
        <DataStatus
          state={state}
          error="Não foi possível carregar as salas."
          offline="Sem conexão: mostrando os dados salvos neste aparelho."
        />
        {data && (
          <ChipGroup>
            <Chip role="button" onPress={goTo(search)}>
              Onde é a minha aula?
            </Chip>
            <Chip role="button" onPress={goTo(planner)}>
              Monte a sua grade
            </Chip>
            <Chip role="button" onPress={goTo(timetable)}>
              {mine.length > 0 && !shared ? `Minha grade (${mine.length})` : 'Minha grade'}
            </Chip>
          </ChipGroup>
        )}
      </Section>

      {data && (
        <>
          {/* Quem abre o link de uma grade vê a grade primeiro. */}
          {shared && timetableSection}
          <FreeRooms
            data={data}
            today={todayInSaoPaulo(now)}
            minute={minuteInSaoPaulo(now)}
            now={now.getTime()}
          />
          <View ref={search}>
            <Section tone="ice" title="Onde é a minha aula?">
              <PeriodChips {...current} />
              {current.subjects.size === 0 ? (
                <NoSections />
              ) : (
                <ClassSearch
                  subjects={current.subjects}
                  rooms={rooms}
                  timetable={shared ? [] : mine}
                  onToggle={toggle}
                />
              )}
            </Section>
          </View>
          <View ref={planner}>
            <Section title="Monte a sua grade">
              <PeriodChips {...next} />
              {next.subjects.size === 0 ? (
                <NoSections />
              ) : (
                <Planner
                  data={data}
                  subjects={next.subjects}
                  rooms={rooms}
                  timetable={shared ? [] : mine}
                  term={next.period?.term ?? 1}
                  onToggle={toggle}
                  onUse={(codes, keys) => {
                    if (shared) leaveShared();
                    updateMine([
                      ...mine.filter((key) => !codes.includes(key.split('|')[0])),
                      ...keys,
                    ]);
                  }}
                />
              )}
            </Section>
          </View>
          {!shared && timetableSection}

          <Section
            title="Quase tudo nesta página é do USPolis"
            split
            aside={
              <Image
                source={require('@/assets/images/uspolis.png')}
                alt="Logo do USPolis"
                contentFit="contain"
                style={styles.logo}
              />
            }>
            <ThemedText>
              As salas, a ocupação delas e a sala de cada aula vêm do{' '}
              <TextLink href="https://www.uspolis.com.br/public/allocations">USPolis</TextLink>, o
              sistema de alocação de salas da Poli. O crédito é todo deles: a gente só organiza o
              que eles publicam. Para não sobrecarregar o sistema, a consulta é feita no máximo uma
              vez por hora
              {data.uspolisCheckedAt ? ` (a última em ${formatDate(data.uspolisCheckedAt)})` : ''}.
            </ThemedText>
            <ThemedText>
              Turmas, horários e vagas vêm das páginas públicas do JupiterWeb
              {data.jupiterCheckedAt
                ? ` (última consulta em ${formatDate(data.jupiterCheckedAt)})`
                : ''}
              , lidas de madrugada, aos poucos: as disciplinas com turma, em geral a cada 3 dias. A
              ideia do montador e o caminho até as turmas vêm do{' '}
              <TextLink href="https://github.com/matrusp/matrusp">MatrUSP</TextLink>.
            </ThemedText>
          </Section>
        </>
      )}
    </Screen>
  );
}

// Perto da matrícula, o JupiterWeb publica dois semestres ao mesmo tempo.
function PeriodChips({
  periods,
  period,
  choose,
}: {
  periods: Period[];
  period: Period | null;
  choose: (key: string) => void;
}) {
  if (periods.length < 2) return null;
  return (
    <ChipGroup role="radiogroup" label="Semestre">
      {periods.map((item) => (
        <Chip
          key={item.key}
          role="radio"
          selected={item.key === period?.key}
          onPress={() => choose(item.key)}>
          {`${item.term}º semestre de ${item.year}`}
        </Chip>
      ))}
    </ChipGroup>
  );
}

function NoSections() {
  return (
    <ThemedText>As turmas ainda não chegaram do JupiterWeb. A busca roda de madrugada.</ThemedText>
  );
}

const styles = StyleSheet.create({
  text: {
    maxWidth: MaxTextWidth,
  },
  logo: {
    width: 135,
    height: 120,
    marginTop: Spacing.two,
  },
});
